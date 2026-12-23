using System;
using System.Collections.Generic;
using System.Diagnostics.CodeAnalysis;
using System.Linq;
using FluentAssertions;
using Moq;
using NetTopologySuite.Geometries;
using Pims.Api.Models.CodeTypes;
using Pims.Api.Services;
using Pims.Core.Exceptions;
using Pims.Core.Security;
using Pims.Core.Test;
using Pims.Dal;
using Pims.Dal.Entities;
using Pims.Dal.Entities.Models;
using Pims.Dal.Exceptions;
using Pims.Dal.Repositories;
using Xunit;

namespace Pims.Api.Test.Services
{
    [Trait("category", "unit")]
    [Trait("category", "api")]
    [Trait("group", "lease")]
    [ExcludeFromCodeCoverage]
    public class LeaseServiceTest
    {
        private const string ContractorNotInTeamError = "Contractor is not assigned to the Lease File's team or the associated Project's team";
        private const string ContractorsCannotRemoveThemselvesError = "Contractors cannot remove themselves from a Lease File. Please contact the admin at pims@gov.bc.ca";
        private TestHelper _helper;

        public LeaseServiceTest()
        {
            this._helper = new TestHelper();
        }

        private LeaseService CreateLeaseService(params Permissions[] permissions)
        {
            var user = PrincipalHelper.CreateForPermission(permissions);
            this._helper.CreatePimsContext(user, true);
            _helper.InitializeDatabase(user);

            return this._helper.Create<LeaseService>();
        }

        private PimsLease CreateActiveLease(bool isMonthToMonth, bool hasStartDate, bool hasExpiryDate)
        {
            var lease = EntityHelper.CreateLease(1);
            lease.LeaseStatusTypeCode = LeaseStatusTypes.ACTIVE.ToString();
            lease.LeaseStatusTypeCodeNavigation = new PimsLeaseStatusType()
            {
                Id = LeaseStatusTypes.ACTIVE.ToString(),
            };
            lease.IsMonthToMonth = isMonthToMonth;
            lease.OrigStartDate = hasStartDate ? new DateTime(2024, 1, 1) : null;
            lease.OrigExpiryDate = hasExpiryDate ? new DateTime(2025, 1, 31) : null;
            lease.PimsLeaseRenewals = new List<PimsLeaseRenewal>();

            return lease;
        }

        private LeaseService CreateLeaseServiceForActiveLeaseUpdate(PimsLease currentLease)
        {
            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(currentLease);
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            return service;
        }

        #region Tests

        [Theory]
        [InlineData(true, false, true, true)]
        [InlineData(false, true, true, true)]
        [InlineData(true, true, true, true)]
        [InlineData(false, false, true, false)]
        [InlineData(true, false, false, false)]
        [InlineData(false, true, false, false)]
        public void GetProjectByLeaseId_ContractorAccess(bool onFileTeam, bool onProjectTeam, bool inRegion, bool allowed)
        {
            var service = this.CreateLeaseService(Permissions.LeaseView, Permissions.ProjectView);
            var file = EntityHelper.CreateLease(1);
            file.RegionCode = 1;
            file.ProjectId = 10;
            file.PimsLeaseLicenseTeams.Clear();
            var contractor = EntityHelper.CreateUser("Contractor", isContractor: true);
            contractor.PersonId = 123;
            contractor.PimsRegionUsers.Clear();
            contractor.PimsRegionUsers.Add(new PimsRegionUser { RegionCode = (short)(inRegion ? 1 : 2) });
            if (onFileTeam)
            {
                file.PimsLeaseLicenseTeams.Add(new() { PersonId = contractor.PersonId });
            }

            var project = new PimsProject { Internal_Id = 10 };
            if (onProjectTeam)
            {
                project.PimsProjectPeople.Add(new() { PersonId = contractor.PersonId });
            }

            var repository = this._helper.GetService<Mock<ILeaseRepository>>();
            repository.Setup(x => x.GetNoTracking(1)).Returns(file);
            repository.Setup(x => x.Get(1)).Returns(file);
            this._helper.GetService<Mock<IUserRepository>>()
                .Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractor);
            this._helper.GetService<Mock<IProjectRepository>>()
                .Setup(x => x.TryGet(10)).Returns(project);

            if (allowed)
            {
                service.GetProjectByLeaseId(1).Should().BeSameAs(project);
            }
            else
            {
                Action act = () => service.GetProjectByLeaseId(1);
                act.Should().Throw<NotAuthorizedException>();
            }
        }

        [Fact]
        public void GetProjectByLeaseId_NoPermission_Denied()
        {
            var service = this.CreateLeaseService();
            Action act = () => service.GetProjectByLeaseId(1);
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void GetProjectByLeaseId_NoProject_ReturnsNull()
        {
            var service = this.CreateLeaseService(Permissions.LeaseView);
            var file = EntityHelper.CreateLease(1);
            file.ProjectId = null;
            var repository = this._helper.GetService<Mock<ILeaseRepository>>();
            repository.Setup(x => x.GetNoTracking(1)).Returns(file);
            repository.Setup(x => x.Get(1)).Returns(file);
            this._helper.GetService<Mock<IUserRepository>>()
                .Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>()))
                .Returns(EntityHelper.CreateUser("Staff"));

            service.GetProjectByLeaseId(1).Should().BeNull();
            this._helper.GetService<Mock<IProjectRepository>>()
                .Verify(x => x.TryGet(It.IsAny<long>()), Times.Never);
        }

        #region GetPage
        [Fact]
        public void GetPage_Success()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView);

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetPage(It.IsAny<LeaseFilter>(), It.IsAny<UserContextModel>()))
                .Returns(new Paged<PimsLease>(new List<PimsLease>() { lease }, 1, 1, 1));
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            var filter = new LeaseFilter() { LFileNo = "L-1234" };
            var properties = service.GetPage(filter, false);

            // Assert
            leaseRepository.Verify(x => x.GetPage(filter, It.IsAny<UserContextModel>()), Times.Once);
        }
        [Fact]
        public void GetPage_Contractor_Success()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView);

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test", isContractor: true);
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });
            user.PersonId = 1;

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetPage(It.IsAny<LeaseFilter>(), It.IsAny<UserContextModel>()))
                .Returns(new Paged<PimsLease>(new List<PimsLease>() { lease }, 1, 1, 1));
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            var filter = new LeaseFilter() { LFileNo = "L-1234" };
            var properties = service.GetPage(filter, false);

            // Assert
            // PersonId should be passed to ensure contractor only sees leases they are assigned to
            leaseRepository.Verify(x => x.GetPage(filter, It.Is<UserContextModel>(uc => uc.PersonId == user.PersonId && uc.IsContractor == true)), Times.Once);
        }

        [Fact]
        public void GetPage_All_ShouldIgnorePagination_Success()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView);

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.Count()).Returns(55); // mock the total amount of leases in the database

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            var filter = new LeaseFilter() { LFileNo = "L-1234" };
            var all = true;
            var properties = service.GetPage(filter, all);

            // Assert
            // Pagination should be ignored and all results should be returned when "all" parameter is true
            leaseRepository.Verify(x => x.GetPage(It.Is<LeaseFilter>(f => f.Page == 1 && f.Quantity == 55), It.IsAny<UserContextModel>()), Times.Once);
        }
        #endregion

        #region Add
        [Fact]
        public void Add_Success()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var service = this.CreateLeaseService(Permissions.LeaseAdd);

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.Add(It.IsAny<PimsLease>())).Returns(lease);
            leaseRepository.Setup(x => x.GetAllChecklistItemTypes()).Returns(new List<PimsLeaseChklstItemType>() {
                new PimsLeaseChklstItemType()
                {
                    LeaseChklstItemTypeCode = "VALID-ITEM",
                    LeaseChklstSectionTypeCode = LeaseChecklistItemSectionTypes.FILEINIT.ToString(),
                    Description = "MY VALID CHECKLIST ITEM",
                    IsRequired = false,
                    EffectiveDate = DateOnly.MinValue,
                    ExpiryDate = null,
                    IsDisabled = false,
                    DisplayOrder = 1,
                    ConcurrencyControlNumber = 1,
                },
            });

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>())).Returns<PimsPropertyLease>(x => x);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            var result = service.Add(lease, new List<UserOverrideCode>());

            // Assert
            result.Should().NotBeNull();
            result.Should().BeAssignableTo<PimsLease>();
            result.LeaseId.Should().Be(1);
            result.PimsLeaseChecklistItems.Should().HaveCount(1);

            leaseRepository.Verify(x => x.Add(It.IsAny<PimsLease>()), Times.Once);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>()), Times.Once);
        }

        [Theory]
        [InlineData(false, true, false, "Active leases must have commencement and expiry dates")]
        [InlineData(false, false, true, "Active leases must have commencement and expiry dates")]
        [InlineData(false, false, false, "Active leases must have commencement and expiry dates")]
        [InlineData(true, false, false, "Active month to month leases must have a commencement date")]
        [InlineData(true, false, true, "Active month to month leases must have a commencement date")]
        [InlineData(false, true, true, null)]
        [InlineData(true, true, true, null)]
        [InlineData(true, true, false, null)]
        public void Add_ActiveLease_ExpiryDateOnlyOptionalWhenMonthToMonth(bool isMonthToMonth, bool hasStartDate, bool hasExpiryDate, string expectedError)
        {
            // Arrange
            var lease = this.CreateActiveLease(isMonthToMonth, hasStartDate, hasExpiryDate);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var service = this.CreateLeaseService(Permissions.LeaseAdd);

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.Add(It.IsAny<PimsLease>())).Returns(lease);
            leaseRepository.Setup(x => x.GetAllChecklistItemTypes()).Returns(new List<PimsLeaseChklstItemType>());

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>())).Returns<PimsPropertyLease>(x => x);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            Action act = () => service.Add(lease, new List<UserOverrideCode>());

            // Assert
            if (expectedError is null)
            {
                act.Should().NotThrow();
                leaseRepository.Verify(x => x.Add(It.IsAny<PimsLease>()), Times.Once);
            }
            else
            {
                act.Should().Throw<BusinessRuleViolationException>().WithMessage(expectedError);
                leaseRepository.Verify(x => x.Add(It.IsAny<PimsLease>()), Times.Never);
            }
        }

        [Fact]
        public void Add_Success_DuplicateTeamMember_IsSupported()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            lease.PimsLeaseLicenseTeams.Add(new() { PersonId = 1, LlTeamProfileTypeCode = "test" });
            lease.PimsLeaseLicenseTeams.Add(new() { PersonId = 1, LlTeamProfileTypeCode = "test" });

            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });
            user.PersonId = 1;

            var service = this.CreateLeaseService(Permissions.LeaseAdd);

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.Add(It.IsAny<PimsLease>())).Returns(lease);
            leaseRepository.Setup(x => x.GetAllChecklistItemTypes()).Returns(new List<PimsLeaseChklstItemType>() {
                new PimsLeaseChklstItemType()
                {
                    LeaseChklstItemTypeCode = "VALID-ITEM",
                    LeaseChklstSectionTypeCode = LeaseChecklistItemSectionTypes.FILEINIT.ToString(),
                    Description = "MY VALID CHECKLIST ITEM",
                    IsRequired = false,
                    EffectiveDate = DateOnly.MinValue,
                    ExpiryDate = null,
                    IsDisabled = false,
                    DisplayOrder = 1,
                    ConcurrencyControlNumber = 1,
                },
            });

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>())).Returns<PimsPropertyLease>(x => x);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            var result = service.Add(lease, new List<UserOverrideCode>());

            // Assert
            result.Should().NotBeNull();
            result.Should().BeAssignableTo<PimsLease>();
            result.LeaseId.Should().Be(1);
            result.PimsLeaseChecklistItems.Should().HaveCount(1);
            result.PimsLeaseLicenseTeams.Should().HaveCount(2);

            leaseRepository.Verify(x => x.Add(It.IsAny<PimsLease>()), Times.Once);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>()), Times.Once);
        }

        [Fact]
        public void Add_Success_Contractor_AssignedToTeam()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            lease.PimsLeaseLicenseTeams.Add(new() { PersonId = 1, LlTeamProfileTypeCode = "test" });

            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });
            contractorUser.PersonId = 1;

            var service = this.CreateLeaseService(Permissions.LeaseAdd);

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.Add(It.IsAny<PimsLease>())).Returns(lease);
            leaseRepository.Setup(x => x.GetAllChecklistItemTypes()).Returns(new List<PimsLeaseChklstItemType>() {
                new PimsLeaseChklstItemType()
                {
                    LeaseChklstItemTypeCode = "VALID-ITEM",
                    LeaseChklstSectionTypeCode = LeaseChecklistItemSectionTypes.FILEINIT.ToString(),
                    Description = "MY VALID CHECKLIST ITEM",
                    IsRequired = false,
                    EffectiveDate = DateOnly.MinValue,
                    ExpiryDate = null,
                    IsDisabled = false,
                    DisplayOrder = 1,
                    ConcurrencyControlNumber = 1,
                },
            });

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>())).Returns<PimsPropertyLease>(x => x);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            // Act
            var result = service.Add(lease, new List<UserOverrideCode>());

            // Assert
            result.Should().NotBeNull();
            result.Should().BeAssignableTo<PimsLease>();
            result.LeaseId.Should().Be(1);
            result.PimsLeaseChecklistItems.Should().HaveCount(1);
            result.PimsLeaseLicenseTeams.Should().HaveCount(1);

            leaseRepository.Verify(x => x.Add(It.IsAny<PimsLease>()), Times.Once);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>()), Times.Once);
        }

        [Fact]
        public void Add_Success_Contractor_AssignedToProject()
        {
            // Arrange
            var project = EntityHelper.CreateProject(1, "test", "test project");
            project.PimsProjectPeople.Add(new PimsProjectPerson()
            {
                PersonId = 1,
                ProjectPersonRoleTypeCode = "test",
            });

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            lease.ProjectId = project.Internal_Id;
            lease.Project = project;

            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });
            contractorUser.PersonId = 1;

            var service = this.CreateLeaseService(Permissions.LeaseAdd);

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.Add(It.IsAny<PimsLease>())).Returns(lease);
            leaseRepository.Setup(x => x.GetAllChecklistItemTypes()).Returns(new List<PimsLeaseChklstItemType>() {
                new PimsLeaseChklstItemType()
                {
                    LeaseChklstItemTypeCode = "VALID-ITEM",
                    LeaseChklstSectionTypeCode = LeaseChecklistItemSectionTypes.FILEINIT.ToString(),
                    Description = "MY VALID CHECKLIST ITEM",
                    IsRequired = false,
                    EffectiveDate = DateOnly.MinValue,
                    ExpiryDate = null,
                    IsDisabled = false,
                    DisplayOrder = 1,
                    ConcurrencyControlNumber = 1,
                },
            });

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>())).Returns<PimsPropertyLease>(x => x);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var projectRepository = this._helper.GetService<Mock<IProjectRepository>>();
            projectRepository.Setup(x => x.TryGet(It.IsAny<long>())).Returns(project);

            // Act
            var result = service.Add(lease, new List<UserOverrideCode>());

            // Assert
            result.Should().NotBeNull();
            result.Should().BeAssignableTo<PimsLease>();
            result.LeaseId.Should().Be(1);
            result.PimsLeaseChecklistItems.Should().HaveCount(1);
            result.Project.PimsProjectPeople.Should().HaveCount(1);

            leaseRepository.Verify(x => x.Add(It.IsAny<PimsLease>()), Times.Once);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>()), Times.Once);
        }

        [Fact]
        public void Add_NoPermission_Error()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;

            var service = this.CreateLeaseService();
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.Add(It.IsAny<PimsLease>())).Returns(lease);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            // Act
            Action act = () => service.Add(lease, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            leaseRepository.Verify(x => x.Add(It.IsAny<PimsLease>()), Times.Never);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>()), Times.Never);
        }

        [Fact]
        public void Add_InvalidRegion_Error()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = 2 });

            var service = this.CreateLeaseService(Permissions.LeaseAdd);

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            leaseRepository.Setup(x => x.Add(It.IsAny<PimsLease>())).Returns(lease);
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            // Act
            Action act = () => service.Add(lease, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            leaseRepository.Verify(x => x.Add(It.IsAny<PimsLease>()), Times.Never);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>()), Times.Never);
        }

        [Fact]
        public void Add_ContractorNotInTeam_Error()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var service = this.CreateLeaseService(Permissions.LeaseAdd);

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            leaseRepository.Setup(x => x.Add(It.IsAny<PimsLease>())).Returns(lease);
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            // Act
            Action act = () => service.Add(lease, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<ContractorNotInTeamException>();
            leaseRepository.Verify(x => x.Add(It.IsAny<PimsLease>()), Times.Never);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>()), Times.Never);
        }

        [Fact]
        public void Add_WithRetiredProperty_Should_Fail()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            PimsProperty retiredProperty = new PimsProperty()
            {
                PropertyId = 100,
                Pid = 1000,
                IsRetired = true,
            };

            lease.PimsPropertyLeases.Add(new PimsPropertyLease()
            {
                Property = retiredProperty,
            });

            var service = this.CreateLeaseService(Permissions.LeaseAdd);

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.Add(It.IsAny<PimsLease>())).Returns(lease);

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(retiredProperty);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            // Act
            Action act = () => service.Add(lease, new List<UserOverrideCode>());

            // Assert
            var ex = act.Should().Throw<BusinessRuleViolationException>();
            ex.WithMessage("New retired property can not be added.");

            leaseRepository.Verify(x => x.Add(It.IsAny<PimsLease>()), Times.Never);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>()), Times.Never);
        }

        [Fact]
        public void Add_WithDisposedProperty_Should_Fail()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            PimsProperty newProperty = new PimsProperty()
            {
                PropertyId = 100,
                Pid = 1000,
            };

            PimsProperty disposedProperty = new PimsProperty()
            {
                PropertyId = 100,
                Pid = 1000,
                PimsDispositionFileProperties = new List<PimsDispositionFileProperty>()
                {
                    new PimsDispositionFileProperty()
                    {
                        DispositionFile = new PimsDispositionFile()
                        {
                            DispositionFileId = 1,
                            DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString(),
                        },
                    },
                },
            };

            var service = this.CreateLeaseService(Permissions.LeaseAdd);

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.Add(It.IsAny<PimsLease>())).Returns(lease);

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(newProperty);
            propertyRepository.Setup(x => x.GetAllAssociationsById(It.IsAny<long>())).Returns(disposedProperty);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            // Act
            Action act = () => service.Add(lease, new List<UserOverrideCode>());

            // Assert
            var ex = act.Should().Throw<BusinessRuleViolationException>();
            ex.WithMessage("Disposed or retired properties may not be added to a Lease. Remove any disposed or retired properties before continuing.");

            leaseRepository.Verify(x => x.Add(It.IsAny<PimsLease>()), Times.Never);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>()), Times.Never);
        }

        #endregion

        #region GetById
        [Fact]
        public void GetById_Success()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView);

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            var result = service.GetById(1);

            // Assert
            result.Should().NotBeNull();
            result.Should().BeAssignableTo<PimsLease>();
            result.LeaseId.Should().Be(1);
            leaseRepository.Verify(x => x.Get(It.IsAny<long>()), Times.Once);
        }

        [Fact]
        public void GetById_NoPermission_Error()
        {
            // Arrange
            var service = this.CreateLeaseService();

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(lease);

            // Act
            Action act = () => service.GetById(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            leaseRepository.Verify(x => x.Get(It.IsAny<long>()), Times.Never);
        }

        [Fact]
        public void GetById_ContractorNotInTeam_Error()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView);

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;

            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            // Act
            Action act = () => service.GetById(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>().WithMessage(ContractorNotInTeamError);
            leaseRepository.Verify(x => x.Get(It.IsAny<long>()), Times.Never);
        }

        #endregion

        #region Properties
        [Fact]
        public void GetProperties_ByFileId_NoPermission()
        {
            // Arrange
            var service = this.CreateLeaseService();

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(new List<PimsPropertyLease>());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            Action act = () => service.GetPropertiesByLeaseId(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            propertyLeaseRepository.Verify(x => x.GetAllByLeaseId(It.IsAny<long>()), Times.Never);
        }

        [Fact]
        public void GetProperties_ByFileId_ContractorNotInTeam_Error()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView, Permissions.PropertyView);

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;

            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(new List<PimsPropertyLease>());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            // Act
            Action act = () => service.GetPropertiesByLeaseId(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>().WithMessage(ContractorNotInTeamError);
            propertyLeaseRepository.Verify(x => x.GetAllByLeaseId(It.IsAny<long>()), Times.Never);
        }

        [Fact]
        public void GetProperties_ByFileId_Success()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView, Permissions.PropertyView);

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(new List<PimsPropertyLease>());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            var properties = service.GetPropertiesByLeaseId(1);

            // Assert
            propertyLeaseRepository.Verify(x => x.GetAllByLeaseId(It.IsAny<long>()), Times.Once);
        }

        [Fact]
        public void GetProperties_ByFileId_Success_Reproject()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView, Permissions.PropertyView);

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>()))
                .Returns(new List<PimsPropertyLease>() { new() { Property = new() { Location = new Point(1, 1) } } });

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.TransformAllPropertiesToLatLong(It.IsAny<List<PimsPropertyLease>>()))
                .Returns<List<PimsPropertyLease>>(x => x);

            // Act
            var properties = service.GetPropertiesByLeaseId(1);

            // Assert
            propertyLeaseRepository.Verify(x => x.GetAllByLeaseId(It.IsAny<long>()), Times.Once);
            propertyService.Verify(x => x.TransformAllPropertiesToLatLong(It.IsAny<List<PimsPropertyLease>>()), Times.Once);
            properties.First().Property.Location.Coordinates.Should().BeEquivalentTo(new Coordinate[] { new Coordinate(1, 1) });
        }

        #endregion

        #region Update
        [Fact]
        public void Update_NoPermission()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);

            var service = this.CreateLeaseService();
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            // Act
            Action act = () => service.Update(lease, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            leaseRepository.Verify(x => x.Update(It.IsAny<PimsLease>(), It.IsAny<bool>()), Times.Never);
        }

        [Fact]
        public void Update_ContractorNotInTeam_Error()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.Update(lease, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<ContractorNotInTeamException>().WithMessage(ContractorNotInTeamError);
            leaseRepository.Verify(x => x.Update(It.IsAny<PimsLease>(), It.IsAny<bool>()), Times.Never);
        }

        [Fact]
        public void Update_NewTotalAllowableCompensation_Success()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);

            var currentLeaseEntity = EntityHelper.CreateLease(1, addProperty: false);

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var compReqFinancialRepository = this._helper.GetService<Mock<ICompReqFinancialService>>();

            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(currentLeaseEntity);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(currentLeaseEntity);

            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));
            compReqFinancialRepository.Setup(c => c.GetAllByLeaseFileId(It.IsAny<long>(), true)).Returns(
                new List<PimsCompReqFinancial>() { new PimsCompReqFinancial() { TotalAmt = 50 } });

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            currentLeaseEntity.TotalAllowableCompensation = 100;
            var result = service.Update(currentLeaseEntity, new List<UserOverrideCode>());

            // Assert
            result.Should().NotBeNull();
            result.TotalAllowableCompensation.Equals(100);
        }

        [Fact]
        public void Update_NewTotalAllowableCompensation_Failure_LessThenCurrentFinancials()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);

            var currentLeaseEntity = EntityHelper.CreateLease(1, addProperty: false);

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var compReqFinancialRepository = this._helper.GetService<Mock<ICompReqFinancialService>>();

            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(currentLeaseEntity);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(currentLeaseEntity);

            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));
            compReqFinancialRepository.Setup(c => c.GetAllByLeaseFileId(It.IsAny<long>(), true)).Returns(
                new List<PimsCompReqFinancial>() { new PimsCompReqFinancial() { TotalAmt = 100 } });

            // Act
            currentLeaseEntity.TotalAllowableCompensation = 99;
            Action act = () => service.Update(currentLeaseEntity, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<BusinessRuleViolationException>();
        }

        [Fact]
        public void Update_Without_StatusNote()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);

            var currentLeaseEntity = new PimsLease()
            {
                LeaseId = 1,
                LeaseStatusTypeCode = "STATUS_A",
            };

            var leaseEntity = new PimsLease()
            {
                LeaseId = 1,
                LeaseStatusTypeCode = "STATUS_A",
            };

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(currentLeaseEntity);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var noteRepository = this._helper.GetService<Mock<INoteRelationshipRepository<PimsLeaseNote>>>();

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            var result = service.Update(leaseEntity, new List<UserOverrideCode>());

            // Assert
            noteRepository.Verify(x => x.AddNoteRelationship(It.IsAny<PimsLeaseNote>()), Times.Never);
        }

        [Fact]
        public void Update_With_StatusNote()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);

            var currentLeaseEntity = new PimsLease()
            {
                LeaseId = 1,
                LeaseStatusTypeCode = "STATUS_A",
            };

            var leaseEntity = new PimsLease()
            {
                LeaseId = 1,
                LeaseStatusTypeCode = "STATUS_B",
            };

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var lookupRepository = this._helper.GetService<Mock<ILookupRepository>>();

            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(currentLeaseEntity);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));
            lookupRepository.Setup(x => x.GetAllLeaseStatusTypes()).Returns(new List<PimsLeaseStatusType>() {
                new PimsLeaseStatusType()
                {
                   LeaseStatusTypeCode= "STATUS_A",
                   Description = "STATUS_A",
                },
                new PimsLeaseStatusType()
                {
                   LeaseStatusTypeCode= "STATUS_B",
                   Description = "STATUS_B",
                },
            });

            var noteRepository = this._helper.GetService<Mock<INoteRelationshipRepository<PimsLeaseNote>>>();

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            var result = service.Update(leaseEntity, new List<UserOverrideCode>());

            // Assert
            noteRepository.Verify(x => x.AddNoteRelationship(It.IsAny<PimsLeaseNote>()), Times.Once);
        }

        [Fact]
        public void UpdateProperties_Success()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.UpdateLocation(It.IsAny<PimsProperty>(), ref It.Ref<PimsProperty>.IsAny, It.IsAny<IEnumerable<UserOverrideCode>>(), false));

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            var updatedLease = service.Update(lease, new List<UserOverrideCode>() { UserOverrideCode.AddLocationToProperty });

            // Assert
            leaseRepository.Verify(x => x.Update(lease, false), Times.Once);
        }

        [Fact]
        public void UpdateProperties_ContractorNotInTeam_Error()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.UpdateProperties(lease, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<ContractorNotInTeamException>().WithMessage(ContractorNotInTeamError);
            propertyLeaseRepository.Verify(x => x.UpdatePropertyLeases(It.IsAny<long>(), It.IsAny<ICollection<PimsPropertyLease>>()), Times.Never);
        }

        [Fact]
        public void UpdateProperties_WithDisposedProperty_Should_Fail()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            PimsProperty property = new PimsProperty()
            {
                PropertyId = 100,
                Pid = 1,
            };

            PimsProperty disposedProperty = new PimsProperty()
            {
                PropertyId = 100,
                Pid = 1000,
                PimsDispositionFileProperties = new List<PimsDispositionFileProperty>()
                {
                    new PimsDispositionFileProperty()
                    {
                        DispositionFile = new PimsDispositionFile()
                        {
                            DispositionFileId = 1,
                            DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString(),
                        },
                    },
                },
            };

            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(property);
            propertyRepository.Setup(x => x.GetAllAssociationsById(It.IsAny<long>())).Returns(disposedProperty);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.UpdateProperties(lease, new List<UserOverrideCode>() { UserOverrideCode.AddLocationToProperty });

            // Assert
            var ex = act.Should().Throw<BusinessRuleViolationException>();
            ex.WithMessage("Disposed or retired properties may not be added to a Lease. Remove any disposed or retired properties before continuing.");
        }

        [Fact]
        public void UpdateProperties_WithExistingDisposedProperty_Success()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            PimsProperty property = new PimsProperty()
            {
                PropertyId = 100,
                Pid = 1,
            };

            PimsProperty disposedProperty = new PimsProperty()
            {
                PropertyId = 100,
                Pid = 1000,
                PimsDispositionFileProperties = new List<PimsDispositionFileProperty>()
                {
                    new PimsDispositionFileProperty()
                    {
                        DispositionFile = new PimsDispositionFile()
                        {
                            DispositionFileId = 1,
                            DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString(),
                        },
                    },
                },
            };
            PimsPropertyLease propertyLease = new PimsPropertyLease()
            {
                Property = disposedProperty,
                LeaseId = lease.LeaseId
            };

            propertyLeaseRepository.Setup(x => x.GetAllByPropertyId(It.IsAny<long>())).Returns(new List<PimsPropertyLease>() { propertyLease });
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(property);
            propertyRepository.Setup(x => x.GetAllAssociationsById(It.IsAny<long>())).Returns(disposedProperty);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.UpdateProperties(lease, new List<UserOverrideCode>() { UserOverrideCode.AddLocationToProperty });

            // Assert
            var ex = act.Should().NotThrow<BusinessRuleViolationException>();
            propertyLeaseRepository.Verify(x => x.UpdatePropertyLeases(lease.LeaseId, It.IsAny<List<PimsPropertyLease>>()), Times.Once);
        }

        [Fact]
        public void UpdateProperties_WithNewRetiredProperty_Should_Fail()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);

            // Simulate adding a new retired property (not already attached)
            var retiredProperty = new PimsProperty()
            {
                PropertyId = 100,
                Pid = 1,
                IsRetired = true,
            };
            var newPropertyLease = new PimsPropertyLease()
            {
                Property = retiredProperty,
                PropertyId = retiredProperty.PropertyId,
                Internal_Id = 0 // Simulate new property (not attached yet)
            };
            lease.PimsPropertyLeases = new List<PimsPropertyLease> { newPropertyLease };

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(retiredProperty);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            // No properties are already attached to this lease
            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(new List<PimsPropertyLease>());

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.UpdateProperties(lease, new List<UserOverrideCode>() { UserOverrideCode.AddLocationToProperty });

            // Assert
            var ex = act.Should().Throw<BusinessRuleViolationException>();
            ex.WithMessage("New retired property can not be added.");
        }

        [Fact]
        public void UpdateProperties_MatchProperties_Success()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(lease.PimsPropertyLeases);
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.UpdateLocation(It.IsAny<PimsProperty>(), ref It.Ref<PimsProperty>.IsAny, It.IsAny<IEnumerable<UserOverrideCode>>(), false));

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            var updatedLease = service.UpdateProperties(lease, new List<UserOverrideCode>() { UserOverrideCode.AddLocationToProperty });

            // Assert
            propertyLeaseRepository.Verify(x => x.UpdatePropertyLeases(lease.LeaseId, It.IsAny<List<PimsPropertyLease>>()), Times.Once);
            propertyService.Verify(x => x.UpdateLocation(It.IsAny<PimsProperty>(), ref It.Ref<PimsProperty>.IsAny, It.IsAny<IEnumerable<UserOverrideCode>>(), false), Times.Once);
        }

        [Fact]
        public void Update_CommencementDate_Overlap_ExpiryDate_Success()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.LeaseStatusTypeCode = LeaseStatusTypes.ACTIVE.ToString();
            lease.LeaseStatusTypeCodeNavigation = new PimsLeaseStatusType()
            {
                Id = LeaseStatusTypes.ACTIVE.ToString(),
            };
            lease.OrigStartDate = new DateTime(2024, 1, 1);
            lease.OrigExpiryDate = new DateTime(2025, 1, 31);

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(lease.PimsPropertyLeases);
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.UpdateLocation(It.IsAny<PimsProperty>(), ref It.Ref<PimsProperty>.IsAny, It.IsAny<IEnumerable<UserOverrideCode>>(), false));

            lease.PimsLeaseRenewals = new List<PimsLeaseRenewal>()
            {
                new()
                {
                    LeaseId = lease.LeaseId,
                    CommencementDt = new DateTime(2025, 1 , 1),
                    ExpiryDt = new DateTime(2025, 12, 31),
                    IsExercised = true,
                },
            };

            // Act
            var updatedLease = service.Update(lease, new List<UserOverrideCode>() { UserOverrideCode.CommencementOverlapExpiryDate });

            // Assert
            leaseRepository.Verify(x => x.Update(lease, false), Times.Once);
            propertyService.Verify(x => x.UpdateLocation(It.IsAny<PimsProperty>(), ref It.Ref<PimsProperty>.IsAny, It.IsAny<IEnumerable<UserOverrideCode>>(), false), Times.Never);
        }

        [Fact]
        public void Update_CommencementDate_Overlap_ExpiryDate_MODIFIED_ThrowOverride()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.LeaseStatusTypeCode = LeaseStatusTypes.ACTIVE.ToString();
            lease.LeaseStatusTypeCodeNavigation = new PimsLeaseStatusType()
            {
                Id = LeaseStatusTypes.ACTIVE.ToString(),
            };
            lease.OrigStartDate = new DateTime(2024, 1, 1);
            lease.OrigExpiryDate = new DateTime(2025, 1, 31);

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(lease.PimsPropertyLeases);
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.UpdateLocation(It.IsAny<PimsProperty>(), ref It.Ref<PimsProperty>.IsAny, It.IsAny<IEnumerable<UserOverrideCode>>(), false));

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            PimsLease updatedLease = EntityHelper.CreateLease(1);
            updatedLease.LeaseId = 1;
            updatedLease.LeaseStatusTypeCode = LeaseStatusTypes.ACTIVE.ToString();
            updatedLease.LeaseStatusTypeCodeNavigation = new PimsLeaseStatusType()
            {
                Id = LeaseStatusTypes.ACTIVE.ToString(),
            };
            updatedLease.PimsLeaseRenewals = new List<PimsLeaseRenewal>(){
                    new()
                    {
                        LeaseId = lease.LeaseId,
                        CommencementDt = new DateTime(2025, 1 , 1),
                        ExpiryDt = new DateTime(2025, 12, 31),
                        IsExercised = true,
                    },
                };
            updatedLease.OrigStartDate = new DateTime(2024, 1, 1);
            updatedLease.OrigExpiryDate = new DateTime(2025, 1, 31);

            // Act
            Action act = () => service.Update(updatedLease, new List<UserOverrideCode>() { });

            // Assert
            var ex = act.Should().Throw<UserOverrideException>();
            ex.Which.UserOverride.Should().Be(UserOverrideCode.CommencementOverlapExpiryDate);
        }

        [Theory]
        [InlineData(false, true, false, "Active leases must have commencement and expiry dates")]
        [InlineData(false, false, true, "Active leases must have commencement and expiry dates")]
        [InlineData(true, false, false, "Active month to month leases must have a commencement date")]
        [InlineData(true, false, true, "Active month to month leases must have a commencement date")]
        [InlineData(false, true, true, null)]
        [InlineData(true, true, true, null)]
        [InlineData(true, true, false, null)]
        public void Update_ActiveLease_ExpiryDateOnlyOptionalWhenMonthToMonth(bool isMonthToMonth, bool hasStartDate, bool hasExpiryDate, string expectedError)
        {
            // Arrange
            var lease = this.CreateActiveLease(isMonthToMonth, hasStartDate, hasExpiryDate);
            var service = this.CreateLeaseServiceForActiveLeaseUpdate(lease);

            // Act
            Action act = () => service.Update(lease, new List<UserOverrideCode>());

            // Assert
            if (expectedError is null)
            {
                act.Should().NotThrow();
            }
            else
            {
                act.Should().Throw<BusinessRuleViolationException>().WithMessage(expectedError);
            }
        }

        [Fact]
        public void Update_MonthToMonth_NoExpiryDate_NewRenewal_DoesNotRequireOverride()
        {
            // Arrange
            var currentLease = this.CreateActiveLease(true, true, false);
            var service = this.CreateLeaseServiceForActiveLeaseUpdate(currentLease);

            var updatedLease = this.CreateActiveLease(true, true, false);
            updatedLease.PimsLeaseRenewals = new List<PimsLeaseRenewal>()
            {
                new()
                {
                    LeaseId = updatedLease.LeaseId,
                    CommencementDt = new DateTime(2025, 1, 1),
                    ExpiryDt = new DateTime(2025, 12, 31),
                    IsExercised = true,
                },
            };

            // Act
            Action act = () => service.Update(updatedLease, new List<UserOverrideCode>());

            // Assert
            act.Should().NotThrow();
        }

        [Fact]
        public void UpdateProperties_MatchProperties_Success_NoInternalId()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);

            var property = EntityHelper.CreateProperty(1, regionCode: 1);
            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var propertyLeases = new List<PimsPropertyLease>() {new PimsPropertyLease()
            {
                Property = property,
                PropertyId = 1,
                Lease = lease,
                Internal_Id = 1,
            } };
            lease.PimsPropertyLeases = propertyLeases;

            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(propertyLeases);
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.UpdateLocation(It.IsAny<PimsProperty>(), ref It.Ref<PimsProperty>.IsAny, It.IsAny<IEnumerable<UserOverrideCode>>(), false));

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            var updatedLease = service.Update(lease, new List<UserOverrideCode>() { UserOverrideCode.AddLocationToProperty });

            // Assert
            var updatedProperty = updatedLease.PimsPropertyLeases.FirstOrDefault().Internal_Id.Should().Be(1);
        }

        [Fact]
        public void UpdateProperties_MatchProperties_NewProperty_Success()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(lease.PimsPropertyLeases);
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Throws<KeyNotFoundException>();
            leaseRepository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            PimsProperty newProperty = null;
            propertyService.Setup(x => x.PopulateNewProperty(It.IsAny<PimsProperty>(), It.IsAny<Boolean>(), It.IsAny<Boolean>()))
                .Returns(newProperty)
                .Callback<PimsProperty, Boolean, Boolean>((x, _, _) =>
                {
                    newProperty = x;
                    newProperty.Internal_Id = 0;
                    newProperty.PropertyDataSourceEffectiveDate = DateOnly.FromDateTime(System.DateTime.Now);
                    newProperty.PropertyDataSourceTypeCode = "PMBC";
                    newProperty.PropertyTypeCode = "UNKNOWN";
                    newProperty.PropertyStatusTypeCode = "UNKNOWN";
                    newProperty.SurplusDeclarationTypeCode = "UNKNOWN";
                    newProperty.RegionCode = 1;
                });

            propertyService.Setup(x => x.PopulateNewFileProperty(It.IsAny<PimsPropertyLease>())).Returns<PimsPropertyLease>(x => x);

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            var updatedLease = service.UpdateProperties(lease, new List<UserOverrideCode>() { UserOverrideCode.AddLocationToProperty });

            // Assert
            propertyLeaseRepository.Verify(x => x.UpdatePropertyLeases(lease.LeaseId, It.IsAny<List<PimsPropertyLease>>()), Times.Once);
            propertyService.Verify(x => x.PopulateNewProperty(It.IsAny<PimsProperty>(), It.IsAny<Boolean>(), It.IsAny<Boolean>()), Times.Once);
        }

        [Fact]
        public void UpdateProperties_RemovePropertyFile_Success()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            var updatedLease = EntityHelper.CreateLease(2, addProperty: false);

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var propertyOperationService = this._helper.GetService<Mock<IPropertyOperationService>>();

            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(lease.PimsPropertyLeases);
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), false)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);
            propertyRepository.Setup(x => x.GetAllAssociationsCountById(It.IsAny<long>())).Returns(3);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));
            propertyOperationService.Setup(x => x.GetOperationsForProperty(It.IsAny<long>())).Returns(new List<PimsPropertyOperation>());

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            updatedLease = service.UpdateProperties(updatedLease, new List<UserOverrideCode>());

            // Assert
            propertyLeaseRepository.Verify(x => x.UpdatePropertyLeases(It.IsAny<long>(), It.IsAny<ICollection<PimsPropertyLease>>()));
            propertyRepository.Verify(x => x.Delete(It.IsAny<PimsProperty>()), Times.Never());
        }

        [Fact]
        public void UpdateProperties_RemoveProperty_Fails_PropertyAssignedToCompReq()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            var deletedProperty = lease.PimsPropertyLeases.FirstOrDefault().Property;
            var updatedLease = EntityHelper.CreateLease(2, addProperty: false);

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var propertyOperationService = this._helper.GetService<Mock<IPropertyOperationService>>();

            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(lease.PimsPropertyLeases);
            propertyLeaseRepository.Setup(x => x.LeaseFilePropertyInCompensationReq(It.IsAny<long>())).Returns(true);
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), false)).Returns(deletedProperty);
            propertyRepository.Setup(x => x.GetAllAssociationsById(It.IsAny<long>())).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);
            propertyRepository.Setup(x => x.GetAllAssociationsCountById(It.IsAny<long>())).Returns(1);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));
            propertyOperationService.Setup(x => x.GetOperationsForProperty(It.IsAny<long>())).Returns(new List<PimsPropertyOperation>());

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.UpdateProperties(updatedLease, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<BusinessRuleViolationException>().WithMessage("Lease File property can not be removed since it's assigned as a property for a compensation requisition");
        }

        [Fact]
        public void UpdateProperties_RemoveProperty_Fails_PropertyIsSubdividedOrConsolidated()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            var deletedProperty = lease.PimsPropertyLeases.FirstOrDefault().Property;
            var updatedLease = EntityHelper.CreateLease(2, addProperty: false);

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var propertyOperationService = this._helper.GetService<Mock<IPropertyOperationService>>();

            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(lease.PimsPropertyLeases);
            propertyLeaseRepository.Setup(x => x.LeaseFilePropertyInCompensationReq(It.IsAny<long>())).Returns(false);
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), false)).Returns(deletedProperty);
            propertyRepository.Setup(x => x.GetAllAssociationsById(It.IsAny<long>())).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);
            propertyRepository.Setup(x => x.GetAllAssociationsCountById(It.IsAny<long>())).Returns(1);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));
            propertyOperationService.Setup(x => x.GetOperationsForProperty(It.IsAny<long>())).Returns(new List<PimsPropertyOperation>() { new() { Internal_Id = 1, SourcePropertyId = deletedProperty.Internal_Id, SourceProperty = deletedProperty } });

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.UpdateProperties(updatedLease, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<BusinessRuleViolationException>().WithMessage("This property cannot be deleted because it is part of a subdivision or consolidation");
        }

        [Fact]
        public void UpdateProperties_RemoveProperty_Success()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            var deletedProperty = lease.PimsPropertyLeases.FirstOrDefault().Property;
            var updatedLease = EntityHelper.CreateLease(2, addProperty: false);

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyLeaseRepository = this._helper.GetService<Mock<IPropertyLeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var propertyOperationService = this._helper.GetService<Mock<IPropertyOperationService>>();

            propertyLeaseRepository.Setup(x => x.GetAllByLeaseId(It.IsAny<long>())).Returns(lease.PimsPropertyLeases);
            propertyLeaseRepository.Setup(x => x.LeaseFilePropertyInCompensationReq(It.IsAny<long>())).Returns(false);
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), false)).Returns(deletedProperty);
            propertyRepository.Setup(x => x.GetAllAssociationsById(It.IsAny<long>())).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);
            propertyRepository.Setup(x => x.GetAllAssociationsCountById(It.IsAny<long>())).Returns(1);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));
            propertyOperationService.Setup(x => x.GetOperationsForProperty(It.IsAny<long>())).Returns(new List<PimsPropertyOperation>());

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            updatedLease = service.UpdateProperties(updatedLease, new List<UserOverrideCode>());

            // Assert
            propertyLeaseRepository.Verify(x => x.UpdatePropertyLeases(It.IsAny<long>(), It.IsAny<ICollection<PimsPropertyLease>>()));
            propertyRepository.Verify(x => x.Delete(deletedProperty), Times.Once);
        }


        [Fact]
        public void UpdateAccountType_Fails_HasCompensationReqs()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            var compRequisition = EntityHelper.CreateCompensationRequisition(1000, null, lease.LeaseId);
            lease.PimsCompensationRequisitions.Add(compRequisition);

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.UpdateLocation(It.IsAny<PimsProperty>(), ref It.Ref<PimsProperty>.IsAny, It.IsAny<IEnumerable<UserOverrideCode>>(), false));

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            var updatedLease = EntityHelper.CreateLease(1);
            updatedLease.LeasePayRvblTypeCode = LeasePaymentReceivableTypes.RCVBL.ToString();
            Action action = () => service.Update(updatedLease, new List<UserOverrideCode>() { UserOverrideCode.AddLocationToProperty });

            // Assert
            action.Should().Throw<BusinessRuleViolationException>();
        }

        [Fact]
        public void UpdateAccountType_Fails_HasPayees()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);

            lease.PimsLeaseStakeholders.Add(new() { LeaseId = lease.LeaseId });

            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(lease.PimsPropertyLeases.FirstOrDefault().Property);
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.UpdateLocation(It.IsAny<PimsProperty>(), ref It.Ref<PimsProperty>.IsAny, It.IsAny<IEnumerable<UserOverrideCode>>(), false));

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.GetCurrentLeaseStatus(It.IsAny<string>())).Returns(LeaseStatusTypes.ACTIVE);
            solver.Setup(x => x.CanEditDetails(It.IsAny<LeaseStatusTypes?>())).Returns(true);
            solver.Setup(x => x.CanEditProperties(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            var updatedLease = EntityHelper.CreateLease(1);
            updatedLease.LeasePayRvblTypeCode = LeasePaymentReceivableTypes.RCVBL.ToString();
            Action action = () => service.Update(updatedLease, new List<UserOverrideCode>() { UserOverrideCode.AddLocationToProperty });

            // Assert
            action.Should().Throw<BusinessRuleViolationException>();
        }

        #endregion

        #region Consultations
        [Fact]
        public void GetConsultations_NoPermission()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);

            var service = this.CreateLeaseService();
            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();

            consultationRepository.Setup(x => x.GetConsultationsByLease(It.IsAny<long>())).Returns(new List<PimsLeaseConsultation>());

            // Act
            Action act = () => service.GetConsultations(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            consultationRepository.Verify(x => x.GetConsultationsByLease(It.IsAny<long>()), Times.Never);
        }

        [Fact]
        public void GetConsultations_ContractorNotInTeam_Error()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView);
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();
            consultationRepository.Setup(x => x.GetConsultationsByLease(It.IsAny<long>())).Returns(new List<PimsLeaseConsultation>());

            // Act
            Action act = () => service.GetConsultations(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>().WithMessage(ContractorNotInTeamError);
            consultationRepository.Verify(x => x.GetConsultationsByLease(It.IsAny<long>()), Times.Never);
        }

        [Fact]
        public void GetConsultations_Success()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView);

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });


            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();
            consultationRepository.Setup(x => x.GetConsultationsByLease(It.IsAny<long>())).Returns(new List<PimsLeaseConsultation>());

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            var result = service.GetConsultations(1);

            // Assert
            consultationRepository.Verify(x => x.GetConsultationsByLease(It.IsAny<long>()), Times.Once);
        }

        [Fact]
        public void GetConsultationById_NoPermission()
        {
            // Arrange
            var service = this.CreateLeaseService();
            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();

            consultationRepository.Setup(x => x.GetConsultationById(It.IsAny<long>())).Returns(new PimsLeaseConsultation());

            // Act
            Action act = () => service.GetConsultationById(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            consultationRepository.Verify(x => x.GetConsultationById(It.IsAny<long>()), Times.Never);
        }

        [Fact]
        public void GetConsultationById_ContractorNotInTeam_Error()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView);
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();
            consultationRepository.Setup(x => x.GetConsultationById(It.IsAny<long>())).Returns(new PimsLeaseConsultation());

            // Act
            Action act = () => service.GetConsultationById(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>().WithMessage(ContractorNotInTeamError);
        }

        [Fact]
        public void GetConsultationById_Success()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView);
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();
            consultationRepository.Setup(x => x.GetConsultationById(It.IsAny<long>())).Returns(new PimsLeaseConsultation());

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            var result = service.GetConsultationById(1);

            // Assert
            consultationRepository.Verify(x => x.GetConsultationById(It.IsAny<long>()), Times.Once);
        }

        [Fact]
        public void AddConsultation_NoPermission()
        {
            // Arrange
            var service = this.CreateLeaseService();
            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();

            consultationRepository.Setup(x => x.AddConsultation(It.IsAny<PimsLeaseConsultation>())).Returns(new PimsLeaseConsultation());

            // Act
            Action act = () => service.AddConsultation(new PimsLeaseConsultation());

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            consultationRepository.Verify(x => x.AddConsultation(It.IsAny<PimsLeaseConsultation>()), Times.Never);
        }

        [Fact]
        public void AddConsultation_ContractorNotInTeam_Error()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();
            consultationRepository.Setup(x => x.AddConsultation(It.IsAny<PimsLeaseConsultation>())).Returns(new PimsLeaseConsultation());

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.CanEditOrDeleteConsultation(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.AddConsultation(new PimsLeaseConsultation());

            // Assert
            act.Should().Throw<ContractorNotInTeamException>().WithMessage(ContractorNotInTeamError);
            consultationRepository.Verify(x => x.AddConsultation(It.IsAny<PimsLeaseConsultation>()), Times.Never);
        }

        [Fact]
        public void AddConsultation_Success()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();
            consultationRepository.Setup(x => x.AddConsultation(It.IsAny<PimsLeaseConsultation>())).Returns(new PimsLeaseConsultation());

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.CanEditOrDeleteConsultation(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            var result = service.AddConsultation(new PimsLeaseConsultation());

            // Assert
            consultationRepository.Verify(x => x.AddConsultation(It.IsAny<PimsLeaseConsultation>()), Times.Once);
        }

        [Fact]
        public void AddConsultation_FinalFile()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);

            var lease = EntityHelper.CreateLease(1);

            var consultation = new PimsLeaseConsultation
            {
                LeaseId = lease.Internal_Id,
            };

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository
                .Setup(x => x.GetNoTracking(lease.Internal_Id))
                .Returns(lease);

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver
                .Setup(x => x.CanEditOrDeleteConsultation(It.IsAny<LeaseStatusTypes?>()))
                .Returns(false);

            // Act
            Action act = () => service.AddConsultation(consultation);

            // Assert
            act.Should().Throw<BusinessRuleViolationException>(
                "The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        [Fact]
        public void Update_Consultation_NoPermission()
        {
            // Arrange
            var service = this.CreateLeaseService();
            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();

            consultationRepository.Setup(x => x.UpdateConsultation(It.IsAny<PimsLeaseConsultation>())).Returns(new PimsLeaseConsultation());

            // Act
            Action act = () => service.UpdateConsultation(new PimsLeaseConsultation());

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            consultationRepository.Verify(x => x.UpdateConsultation(It.IsAny<PimsLeaseConsultation>()), Times.Never);
        }

        [Fact]
        public void Update_Consultation_ContractorNotInTeam_Error()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();
            consultationRepository.Setup(x => x.UpdateConsultation(It.IsAny<PimsLeaseConsultation>())).Returns(new PimsLeaseConsultation());

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.CanEditOrDeleteConsultation(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.UpdateConsultation(new PimsLeaseConsultation());

            // Assert
            act.Should().Throw<ContractorNotInTeamException>().WithMessage(ContractorNotInTeamError);
            consultationRepository.Verify(x => x.UpdateConsultation(It.IsAny<PimsLeaseConsultation>()), Times.Never);
        }

        [Fact]
       public void Update_Consultation_FinalFile()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);

            var lease = EntityHelper.CreateLease(1);

            var consultation = new PimsLeaseConsultation
            {
                LeaseId = lease.Internal_Id,
            };

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository
                .Setup(x => x.GetNoTracking(lease.Internal_Id))
                .Returns(lease);

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver
                .Setup(x => x.CanEditOrDeleteConsultation(It.IsAny<LeaseStatusTypes?>()))
                .Returns(false);

            // Act
            Action act = () => service.UpdateConsultation(consultation);

            // Assert
            act.Should().Throw<BusinessRuleViolationException>(
                "The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        [Fact]
        public void Update_Consultation_Success()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();
            consultationRepository.Setup(x => x.UpdateConsultation(It.IsAny<PimsLeaseConsultation>())).Returns(new PimsLeaseConsultation());

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.CanEditOrDeleteConsultation(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            var result = service.UpdateConsultation(new PimsLeaseConsultation());

            // Assert
            consultationRepository.Verify(x => x.UpdateConsultation(It.IsAny<PimsLeaseConsultation>()), Times.Once);
        }

        [Fact]
        public void Delete_Consultation_NoPermission()
        {
            // Arrange
            var service = this.CreateLeaseService();
            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();

            consultationRepository.Setup(x => x.TryDeleteConsultation(It.IsAny<long>())).Returns(true);

            // Act
            Action act = () => service.DeleteConsultation(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            consultationRepository.Verify(x => x.TryDeleteConsultation(It.IsAny<long>()), Times.Never);
        }

        [Fact]
        public void Delete_Consultation_ContractorNotInTeam_Error()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();
            consultationRepository.Setup(x => x.GetConsultationById(It.IsAny<long>())).Returns(EntityHelper.CreateLeaseConsultationItem(1, leaseId: lease.LeaseId));
            consultationRepository.Setup(x => x.TryDeleteConsultation(It.IsAny<long>())).Returns(true);

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.CanEditOrDeleteConsultation(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.DeleteConsultation(1);

            // Assert
            act.Should().Throw<ContractorNotInTeamException>().WithMessage(ContractorNotInTeamError);
            consultationRepository.Verify(x => x.TryDeleteConsultation(It.IsAny<long>()), Times.Never);
        }

        [Fact]
        public void Delete_Consultation_FinalFile()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();

            consultationRepository.Setup(x => x.TryDeleteConsultation(It.IsAny<long>())).Returns(true);
            consultationRepository.Setup(x => x.GetConsultationById(It.IsAny<long>())).Returns(EntityHelper.CreateLeaseConsultationItem());
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.CanEditOrDeleteConsultation(It.IsAny<LeaseStatusTypes?>())).Returns(false);

            // Act
            Action act = () => service.DeleteConsultation(1);

            // Assert
            act.Should().Throw<BusinessRuleViolationException>("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        [Fact]
        public void Delete_Consultation_Success()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            var consultationRepository = this._helper.GetService<Mock<IConsultationRepository>>();
            consultationRepository.Setup(x => x.TryDeleteConsultation(It.IsAny<long>())).Returns(true);
            consultationRepository.Setup(x => x.GetConsultationById(It.IsAny<long>())).Returns(EntityHelper.CreateLeaseConsultationItem());

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.CanEditOrDeleteConsultation(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            var result = service.DeleteConsultation(1);

            // Assert
            consultationRepository.Verify(x => x.TryDeleteConsultation(It.IsAny<long>()), Times.Once);
            result.Should().BeTrue();
        }
        #endregion

        #region Insurance

        [Fact]
        public void UpdateInsurance_ContractorNotInTeam_Error()
        {
            // Arrange
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.UpdateLeaseInsurances(It.IsAny<long>(), It.IsAny<IEnumerable<PimsInsurance>>())).Returns(new List<PimsInsurance>());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.CanEditInsurance(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.UpdateInsuranceByLeaseId(1, new List<PimsInsurance>());

            // Assert
            act.Should().Throw<ContractorNotInTeamException>().WithMessage(ContractorNotInTeamError);
            leaseRepository.Verify(x => x.UpdateLeaseInsurances(It.IsAny<long>(), It.IsAny<IEnumerable<PimsInsurance>>()), Times.Never);
        }

        [Fact]
        public void UpdateInsurance_FinalFile()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();

            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = 1 });
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));

            leaseRepository.Setup(x => x.UpdateLeaseInsurances(It.IsAny<long>(), It.IsAny<IEnumerable<PimsInsurance>>())).Returns(new List<PimsInsurance>());

            // Act
            Action act = () => service.UpdateInsuranceByLeaseId(1, new List<PimsInsurance>());

            // Assert
            act.Should().Throw<BusinessRuleViolationException>("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }
        #endregion

        #region Stakeholders
        [Fact]
        public void GetStakeholders_ContractorNotInTeam_Error()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView);
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var stakeholderRepository = this._helper.GetService<Mock<ILeaseStakeholderRepository>>();
            stakeholderRepository.Setup(x => x.GetByLeaseId(It.IsAny<long>())).Returns(new List<PimsLeaseStakeholder>());

            // Act
            Action act = () => service.GetStakeholdersByLeaseId(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>().WithMessage(ContractorNotInTeamError);
            stakeholderRepository.Verify(x => x.GetByLeaseId(It.IsAny<long>()), Times.Never);
        }

        [Fact]
        public void UpdateStakeholders_FinalFile()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var stakeholderRepository = this._helper.GetService<Mock<ILeaseStakeholderRepository>>();
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();

            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = 1 });
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));

            stakeholderRepository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<IEnumerable<PimsLeaseStakeholder>>())).Returns(new List<PimsLeaseStakeholder>());

            // Act
            Action act = () => service.UpdateStakeholdersByLeaseId(1, new List<PimsLeaseStakeholder>());

            // Assert
            act.Should().Throw<BusinessRuleViolationException>("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        [Fact]
        public void UpdateStakeholders_ContractorNotInTeam_Error()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var stakeholderRepository = this._helper.GetService<Mock<ILeaseStakeholderRepository>>();
            stakeholderRepository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<IEnumerable<PimsLeaseStakeholder>>())).Returns(new List<PimsLeaseStakeholder>());

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.CanEditStakeholders(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.UpdateStakeholdersByLeaseId(1, new List<PimsLeaseStakeholder>());

            // Assert
            act.Should().Throw<ContractorNotInTeamException>().WithMessage(ContractorNotInTeamError);
            stakeholderRepository.Verify(x => x.Update(It.IsAny<long>(), It.IsAny<IEnumerable<PimsLeaseStakeholder>>()), Times.Never);
        }
        #endregion

        #region Checklists

        [Fact]
        public void GetChecklist_Success()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView);

            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.GetAllChecklistItemsByLeaseId(It.IsAny<long>())).Returns(new List<PimsLeaseChecklistItem>());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            var result = service.GetChecklistItems(1);

            // Assert
            leaseRepository.Verify(x => x.GetAllChecklistItemsByLeaseId(It.IsAny<long>()), Times.Once);
        }

        [Fact]
        public void GetChecklist_ContractorNotInTeam_Error()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseView);
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.Get(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.GetAllChecklistItemsByLeaseId(It.IsAny<long>())).Returns(new List<PimsLeaseChecklistItem>());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            // Act
            Action act = () => service.GetChecklistItems(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>().WithMessage(ContractorNotInTeamError);
            leaseRepository.Verify(x => x.GetAllChecklistItemsByLeaseId(It.IsAny<long>()), Times.Never);
        }

        [Fact]
        public void UpdateChecklist_ContractorNotInTeam_Error()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var lease = EntityHelper.CreateLease(1);
            lease.RegionCode = 1;
            var contractorUser = EntityHelper.CreateUser("Test", isContractor: true);
            contractorUser.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = lease.RegionCode.Value });

            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();
            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(lease);
            leaseRepository.Setup(x => x.GetAllChecklistItemsByLeaseId(It.IsAny<long>())).Returns(new List<PimsLeaseChecklistItem>());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var solver = this._helper.GetService<Mock<ILeaseStatusSolver>>();
            solver.Setup(x => x.CanEditChecklists(It.IsAny<LeaseStatusTypes?>())).Returns(true);

            // Act
            Action act = () => service.UpdateChecklistItems(1, new List<PimsLeaseChecklistItem>());

            // Assert
            act.Should().Throw<NotAuthorizedException>().WithMessage(ContractorNotInTeamError);
            leaseRepository.Verify(x => x.GetAllChecklistItemsByLeaseId(It.IsAny<long>()), Times.Never);
            leaseRepository.Verify(x => x.AddChecklistItem(It.IsAny<PimsLeaseChecklistItem>()), Times.Never);
            leaseRepository.Verify(x => x.UpdateChecklistItem(It.IsAny<PimsLeaseChecklistItem>()), Times.Never);
        }

        [Fact]
        public void UpdateChecklist_FinalFile()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit);
            var leaseRepository = this._helper.GetService<Mock<ILeaseRepository>>();

            var user = EntityHelper.CreateUser("Test");
            user.PimsRegionUsers.Add(new PimsRegionUser() { RegionCode = 1 });
            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            leaseRepository.Setup(x => x.GetNoTracking(It.IsAny<long>())).Returns(EntityHelper.CreateLease(1));

            // Act
            Action act = () => service.UpdateChecklistItems(1, new List<PimsLeaseChecklistItem>());

            // Assert
            act.Should().Throw<BusinessRuleViolationException>("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }
        #endregion

        #endregion
        #region Survey plan matching
        [Fact]
        public void MatchProperties_SurveyPlan_UsesExistingProperty()
        {
            // Arrange
            var service = this.CreateLeaseService(Permissions.LeaseEdit, Permissions.PropertyView);
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            var incoming = new PimsProperty { SurveyPlanNumber = "VIP1209OS", Pid = null, Pin = null };
            var existing = new PimsProperty { Internal_Id = 42, SurveyPlanNumber = "VIP1209OS", IsRetired = false };
            var association = new PimsPropertyLease { Property = incoming };
            var file = new PimsLease();

            file.PimsPropertyLeases = new List<PimsPropertyLease> { association };
            propertyRepository.Setup(x => x.GetWithOnlyPlan("VIP1209OS", false)).Returns(existing);

            // Act
            var match = typeof(LeaseService).GetMethod("MatchProperties", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic);
            Assert.NotNull(match);
            match.Invoke(service, new object[] { file, new List<UserOverrideCode>(), new HashSet<long>() });

            // Assert
            Assert.Same(existing, association.Property);
            Assert.Equal(42, association.PropertyId);
            propertyRepository.Verify(x => x.GetWithOnlyPlan("VIP1209OS", false), Times.Once);
            propertyService.Verify(x => x.PopulateNewProperty(It.IsAny<PimsProperty>(), It.IsAny<bool>(), It.IsAny<bool>()), Times.Never);
        }
        #endregion

    }
}
