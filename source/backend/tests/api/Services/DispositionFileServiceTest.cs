using System;
using System.Collections.Generic;
using System.Diagnostics.CodeAnalysis;
using System.Linq;
using FluentAssertions;
using Moq;
using NetTopologySuite.Geometries;
using Pims.Api.Constants;
using Pims.Api.Models.CodeTypes;
using Pims.Api.Services;
using Pims.Core.Api.Exceptions;
using Pims.Core.Exceptions;
using Pims.Core.Security;
using Pims.Core.Test;
using Pims.Dal.Entities;
using Pims.Dal.Entities.Models;
using Pims.Dal.Exceptions;
using Pims.Dal.Repositories;
using Xunit;

namespace Pims.Api.Test.Services
{
    [Trait("category", "unit")]
    [Trait("category", "api")]
    [Trait("group", "disposition")]
    [ExcludeFromCodeCoverage]
    public class DispositionFileServiceTest
    {
        private readonly TestHelper _helper;

        public DispositionFileServiceTest()
        {
            this._helper = new TestHelper();
        }

        private DispositionFileService CreateDispositionServiceWithPermissions(params Permissions[] permissions)
        {
            var user = PrincipalHelper.CreateForPermission(permissions);
            return this._helper.Create<DispositionFileService>(user);
        }

        #region GetById
        [Fact]
        public void GetById_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);

            var dispFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);

            // Act
            var result = service.GetById(1);

            // Assert
            repository.Verify(x => x.GetById(It.IsAny<long>()), Times.Exactly(2));
        }

        [Fact]
        public void GetById_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            var dispFile = EntityHelper.CreateDispositionFile();

            // Act
            Action act = () => service.GetById(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }
        #endregion

        #region Properties

        [Fact]
        public void GetProperties_ByDispositionFileId_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);

            var dispFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            repository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionFileProperty>());

            // Act
            Action act = () => service.GetProperties(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void GetProperties_ByDispositionFileId_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView, Permissions.PropertyView);

            var dispFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            repository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionFileProperty>());

            // Act
            var properties = service.GetProperties(1);

            // Assert
            repository.Verify(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>()), Times.Once);
        }

        [Fact]
        public void GetProperties_ByDispositionFileId_Success_Reproject()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView, Permissions.PropertyView);

            var dispFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            repository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>()))
                .Returns(new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Property = new PimsProperty() { Location = new Point(1, 1) } } });

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.TransformAllPropertiesToLatLong(It.IsAny<List<PimsDispositionFileProperty>>()))
                .Returns<List<PimsDispositionFileProperty>>(x => x);

            // Act
            var properties = service.GetProperties(1);

            // Assert
            repository.Verify(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>()), Times.Once);
            propertyService.Verify(x => x.TransformAllPropertiesToLatLong(It.IsAny<List<PimsDispositionFileProperty>>()), Times.Once);
            properties.FirstOrDefault().Property.Location.Coordinates.Should().BeEquivalentTo(new Coordinate[] { new Coordinate(1, 1) });
        }
        #endregion

        #region GetLastUpdate

        [Fact]
        public void GetLastUpdate_ByDispositionFileId_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            var dispFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetLastUpdateBy(It.IsAny<long>())).Returns(new LastUpdatedByModel());

            // Act
            Action act = () => service.GetLastUpdateInformation(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void GetLastUpdate_ByDispositionFileId_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);

            var dispFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetLastUpdateBy(It.IsAny<long>())).Returns(new LastUpdatedByModel());

            // Act
            var properties = service.GetLastUpdateInformation(1);

            // Assert
            repository.Verify(x => x.GetLastUpdateBy(It.IsAny<long>()), Times.Once);
        }
        #endregion

        #region GetPage
        [Fact]
        public void GetPage_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);

            var dispFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetPageDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>())).Returns(new Paged<PimsDispositionFile>(new[] { dispFile }));

            var userRepository = _helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            // Act
            var result = service.GetPage(new DispositionFilter());

            // Assert
            repository.Verify(x => x.GetPageDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()), Times.Once);
        }

        [Fact]
        public void GetPage_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            var dispFile = EntityHelper.CreateDispositionFile();

            // Act
            Action act = () => service.GetPage(new DispositionFilter());

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }
        #endregion

        #region Add

        [Fact]
        public void Add_Should_Fail_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();
            var dispFile = EntityHelper.CreateDispositionFile(1);

            // Act
            Action act = () => service.Add(dispFile, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void Add_ThrowIfNull()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionAdd);

            var dspFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            // Act
            Action act = () => service.Add(null, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<ArgumentNullException>();
            repository.Verify(x => x.Add(It.IsAny<PimsDispositionFile>()), Times.Never);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsDispositionFileProperty>()), Times.Never);
        }

        [Fact]
        public void Add_Fails_Duplicate_Team()
        {
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionAdd);
            var dispFile = EntityHelper.CreateDispositionFile();

            dispFile.PimsDispositionFileTeams.Add(new PimsDispositionFileTeam() { PersonId = 1, DspFlTeamProfileTypeCode = "LISTAGENT" });
            dispFile.PimsDispositionFileTeams.Add(new PimsDispositionFileTeam() { PersonId = 2, DspFlTeamProfileTypeCode = "LISTAGENT" });

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser(1, Guid.NewGuid(), "Test", regionCode: 1));

            var lookupRepository = this._helper.GetService<Mock<ILookupRepository>>();
            lookupRepository.Setup(x => x.GetAllRegions()).Returns(new List<PimsRegion>() { new PimsRegion() { Code = 4, RegionName = "Cannot determine" } });

            // Act
            Action act = () => service.Add(dispFile, new List<UserOverrideCode>() { UserOverrideCode.AddPropertyToInventory });

            // Assert
            act.Should().NotThrow<BadRequestException>();
            repository.Verify(x => x.Add(It.IsAny<PimsDispositionFile>()), Times.Once);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsDispositionFileProperty>()), Times.Never);
        }

        [Fact]
        public void Add_ContractorNotInTeamException_Fail_IsContractor()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionAdd);

            var dispositionFile = EntityHelper.CreateDispositionFile();

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var contractorUser = EntityHelper.CreateUser(1, Guid.NewGuid(), username: "Test", isContractor: true);
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            // Act
            Action act = () => service.Add(dispositionFile, new List<UserOverrideCode>() { UserOverrideCode.UpdateRegion });

            // Assert
            var ex = act.Should().Throw<ContractorNotInTeamException>();
            repository.Verify(x => x.Add(It.IsAny<PimsDispositionFile>()), Times.Never);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsDispositionFileProperty>()), Times.Never);
        }

        [Fact]
        public void Add_Success_IsContractor_AssignedToTeam()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionAdd);

            var dispositionFile = EntityHelper.CreateDispositionFile();
            dispositionFile.PimsDispositionFileTeams.Add(new PimsDispositionFileTeam() { PersonId = 1, DspFlTeamProfileTypeCode = "test" });

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();

            var newGuid = Guid.NewGuid();
            var contractorUser = EntityHelper.CreateUser(1, newGuid, username: "Test", isContractor: true, regionCode: 1);
            contractorUser.PersonId = 1;
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.Add(It.IsAny<PimsDispositionFile>())).Returns(dispositionFile);

            var lookupRepository = this._helper.GetService<Mock<ILookupRepository>>();
            lookupRepository.Setup(x => x.GetAllRegions()).Returns(new List<PimsRegion>() { new PimsRegion() { Code = 4, RegionName = "Cannot determine" } });

            // Act
            var result = service.Add(dispositionFile, new List<UserOverrideCode>());

            // Assert
            repository.Verify(x => x.Add(It.IsAny<PimsDispositionFile>()), Times.Once);
        }

        [Fact]
        public void Add_Success_FileMarkerLocation()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionAdd);

            var dispositionFile = EntityHelper.CreateDispositionFile();
            var property = EntityHelper.CreateProperty(1000, regionCode: 1);

            dispositionFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Property = property } };

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.Add(It.IsAny<PimsDispositionFile>())).Returns(dispositionFile);

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(property);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser(1, Guid.NewGuid(), "Test", regionCode: 1));

            var lookupRepository = this._helper.GetService<Mock<ILookupRepository>>();
            lookupRepository.Setup(x => x.GetAllRegions()).Returns(new List<PimsRegion>() { new PimsRegion() { Code = 4, RegionName = "Cannot determine" } });

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            // Act
            var result = service.Add(dispositionFile, new List<UserOverrideCode>());

            // Assert
            repository.Verify(x => x.Add(It.IsAny<PimsDispositionFile>()), Times.Once);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsDispositionFileProperty>()), Times.Once);
        }

        [Fact]
        public void Add_WithRetiredProperty_Should_Fail()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionAdd);

            var dispositionFile = EntityHelper.CreateDispositionFile();
            var pimsProperty = EntityHelper.CreateProperty(1000, isRetired: true);

            dispositionFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>()
            {
                new PimsDispositionFileProperty()
                {
                    DispositionFilePropertyId = 0,
                    Property = pimsProperty,
                },
            };

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.Add(It.IsAny<PimsDispositionFile>())).Returns(dispositionFile);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispositionFile);

            var lookupRepository = this._helper.GetService<Mock<ILookupRepository>>();
            lookupRepository.Setup(x => x.GetAllRegions()).Returns(new List<PimsRegion>() { new PimsRegion() { Code = 4, RegionName = "Cannot determine" } });

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(pimsProperty);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            // Act
            Action act = () => service.Add(dispositionFile, new List<UserOverrideCode>());

            // Assert
            var ex = act.Should().Throw<BusinessRuleViolationException>();
            ex.WithMessage("New retired property can not be added.");
            repository.Verify(x => x.Add(It.IsAny<PimsDispositionFile>()), Times.Never);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsDispositionFileProperty>()), Times.Never);
        }

        #endregion

        #region Update
        [Fact]
        public void Update_Should_Fail_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();
            var dispFile = EntityHelper.CreateDispositionFile(1);

            // Act
            Action act = () => service.Update(1, dispFile, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void Update_Should_Fail_Invalid_DispositionFileId()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var dispFile = EntityHelper.CreateDispositionFile(1);

            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);

            // Act
            Action act = () => service.Update(2, dispFile, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<BadRequestException>();
        }

        [Fact]
        public void Update_Should_Fail_Duplicate_Team()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var dispFile = EntityHelper.CreateDispositionFile(1);

            dispFile.PimsDispositionFileTeams.Add(new PimsDispositionFileTeam() { PersonId = 1, DspFlTeamProfileTypeCode = "LISTAGENT" });
            dispFile.PimsDispositionFileTeams.Add(new PimsDispositionFileTeam() { PersonId = 2, DspFlTeamProfileTypeCode = "LISTAGENT" });

            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);

            // Act
            Action act = () => service.Update(1, dispFile, new List<UserOverrideCode>());

            // Assert
            act.Should().NotThrow<BadRequestException>();
        }

        [Fact]
        public void Update_Should_Fail_Region_Validation()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var dispFile = EntityHelper.CreateDispositionFile(1);
            dispFile.PimsDispositionSales = new List<PimsDispositionSale>() { new PimsDispositionSale() { SaleFinalAmt = 1 } };

            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetRegion(It.IsAny<long>())).Returns(2);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispFile);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            // Act
            Action act = () => service.Update(1, dispFile, new List<UserOverrideCode>());

            // Assert
            var ex = act.Should().Throw<UserOverrideException>();
            ex.Which.UserOverride.Should().Be(UserOverrideCode.UpdateRegion);
        }

        public static IEnumerable<object[]> UpdateFinalValidationUserOverrideParameters =>
            new List<object[]>
            {
                new object[] { DispositionFileStatusTypes.COMPLETE },
                new object[] { DispositionFileStatusTypes.ARCHIVED },
                new object[] { DispositionFileStatusTypes.CANCELLED },
            };

        [Theory]
        [MemberData(nameof(UpdateFinalValidationUserOverrideParameters))]
        public void Update_Final_Validation_UserOverride(DispositionFileStatusTypes fileStatus)
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var dispositionFilePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();

            var dispFile = EntityHelper.CreateDispositionFile(1);

            var updateDispFile = EntityHelper.CreateDispositionFile(2);
            updateDispFile.DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString();
            updateDispFile.PimsDispositionSales = new List<PimsDispositionSale>() { new PimsDispositionSale() }; // this file has no sale amount, and will fail validation

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetRegion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispFile);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);

            dispositionFilePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionFileProperty>() { });

            // Act
            Action act = () => service.Update(2, updateDispFile, new List<UserOverrideCode>() { UserOverrideCode.DispositionFileFinalStatus });

            // Assert
            var ex = act.Should().Throw<BusinessRuleViolationException>();
            ex.WithMessage("You have not added a Sales Price. Please add a Sales Price before completion.");
        }

        [Fact]
        public void Update_Should_Fail_Complete_NoSale()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var dispositionFilePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var dispFile = EntityHelper.CreateDispositionFile(1);
            var updateDispFile = EntityHelper.CreateDispositionFile(2);
            updateDispFile.DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString();
            updateDispFile.PimsDispositionSales = new List<PimsDispositionSale>() { new PimsDispositionSale() }; // this file has no sale amount, and will fail validation

            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetRegion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispFile);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);
            dispositionFilePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionFileProperty>() { });

            // Act
            Action act = () => service.Update(2, updateDispFile, new List<UserOverrideCode>() { UserOverrideCode.DispositionFileFinalStatus });

            // Assert
            var ex = act.Should().Throw<BusinessRuleViolationException>();
            ex.WithMessage("You have not added a Sales Price. Please add a Sales Price before completion.");
        }

        [Fact]
        public void Update_Should_Fail_Complete_NonInventoryProperty()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var dispositionFilePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var dispFile = EntityHelper.CreateDispositionFile(1);
            dispFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() };
            var updateDispFile = EntityHelper.CreateDispositionFile(2);
            updateDispFile.DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString();
            dispFile.PimsDispositionSales = new List<PimsDispositionSale>() { new PimsDispositionSale() { SaleFinalAmt = 1 } };

            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetRegion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispFile);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);

            var nonInventoryProperty = EntityHelper.CreateProperty(1);
            nonInventoryProperty.IsOwned = false;
            dispositionFilePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Property = nonInventoryProperty } });

            // Act
            Action act = () => service.Update(2, updateDispFile, new List<UserOverrideCode>() { UserOverrideCode.DispositionFileFinalStatus });

            // Assert
            var ex = act.Should().Throw<BusinessRuleViolationException>();
            ex.WithMessage("You have one or more properties attached to this Disposition file that is NOT in the \"Core Inventory\" (i.e. owned by BCTFA and/or HMK). To complete this file you must either, remove these non \"Non-Core Inventory\" properties, OR make sure the property is added to the PIMS inventory first.");
        }

        [Theory]
        [MemberData(nameof(UpdateFinalValidationUserOverrideParameters))]
        public void Update_Should_Fail_Final(DispositionFileStatusTypes fileStatus)
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var dispFile = EntityHelper.CreateDispositionFile(1);
            dispFile.DispositionFileStatusTypeCode = fileStatus.ToString();
            dispFile.PimsDispositionSales = new List<PimsDispositionSale>() { new PimsDispositionSale() { SaleFinalAmt = 1 } };

            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetRegion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispFile);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            // Act
            Action act = () => service.Update(1, dispFile, new List<UserOverrideCode>() { UserOverrideCode.UpdateRegion, UserOverrideCode.DispositionFileFinalStatus });

            // Assert
            var ex = act.Should().Throw<BusinessRuleViolationException>();
            ex.WithMessage("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        [Fact]
        public void Update_Should_Fail_Not_Sold()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var dispFile = EntityHelper.CreateDispositionFile(1);
            dispFile.DispositionFileStatusTypeCode = DispositionFileStatusTypes.ACTIVE.ToString();
            dispFile.PimsDispositionSales = new List<PimsDispositionSale>() { new PimsDispositionSale() { SaleFinalAmt = 1 } };

            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetRegion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispFile);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var dispositionFilePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            dispositionFilePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionFileProperty>());

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            // Act
            var updateDispFile = EntityHelper.CreateDispositionFile(1);
            updateDispFile.DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString();
            Action act = () => service.Update(1, updateDispFile, new List<UserOverrideCode>() { UserOverrideCode.UpdateRegion, UserOverrideCode.DispositionFileFinalStatus });

            // Assert
            var ex = act.Should().Throw<BusinessRuleViolationException>();
            ex.WithMessage("File Disposition Status has not been set to SOLD, so the related file properties cannot be Disposed. To proceed, set file disposition status to SOLD, or cancel the Disposition file.");
        }

        [Fact]
        public void Update_UserOverride_Dispose()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var dispositionFilePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var dispFile = EntityHelper.CreateDispositionFile(1);
            dispFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() };
            var updateDispFile = EntityHelper.CreateDispositionFile(2);
            updateDispFile.DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString();
            updateDispFile.DispositionStatusTypeCode = DispositionStatusTypes.SOLD.ToString();
            dispFile.PimsDispositionSales = new List<PimsDispositionSale>() { new PimsDispositionSale() { SaleFinalAmt = 1 } };

            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetRegion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispFile);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var inventoryProperty = EntityHelper.CreateProperty(1);
            inventoryProperty.IsOwned = true;
            dispositionFilePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Property = inventoryProperty } });

            // Act
            Action act = () => service.Update(2, updateDispFile, new List<UserOverrideCode>() { UserOverrideCode.DispositionFileFinalStatus });

            // Assert
            var ex = act.Should().Throw<UserOverrideException>();
            ex.Which.UserOverride.Should().Be(UserOverrideCode.DisposeOfProperties);
        }

        public static IEnumerable<object[]> UpdateFinalValidationSuccessParameters =>
            new List<object[]>
            {
                new object[] { DispositionFileStatusTypes.ACTIVE },
                new object[] { DispositionFileStatusTypes.DRAFT },
                new object[] { DispositionFileStatusTypes.HOLD },
            };

        [Theory]
        [MemberData(nameof(UpdateFinalValidationSuccessParameters))]
        public void Update_Final_Validation_Success(DispositionFileStatusTypes fileStatus)
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var dispFile = EntityHelper.CreateDispositionFile(1);
            dispFile.DispositionFileStatusTypeCode = fileStatus.ToString();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetRegion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispFile);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            // Act
            var result = service.Update(1, dispFile, new List<UserOverrideCode>());

            // Assert
            result.Should().NotBeNull();
            repository.Verify(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>()), Times.Once);
        }
        [Fact]
        public void Update_NotAuthorized_IsContractor()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.PimsDispositionFileTeams = new List<PimsDispositionFileTeam>();

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispositionFile);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispositionFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var contractorUser = EntityHelper.CreateUser(1, Guid.NewGuid(), username: "Test", isContractor: true);
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            // Act
            Action act = () => service.Update(1, dispositionFile, new List<UserOverrideCode>() { UserOverrideCode.UpdateRegion });

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void Update_IsContractor_SelfRemoved_ShouldFail()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.PimsDispositionFileTeams = new List<PimsDispositionFileTeam>()
            {
                new PimsDispositionFileTeam()
                {
                    DispositionFileTeamId = 100,
                    DispositionFileId = 1,
                    PersonId = 20,
                }
            };

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispositionFile);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispositionFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var contractorUser = EntityHelper.CreateUser(1, Guid.NewGuid(), username: "Test", isContractor: true, regionCode: 1);
            contractorUser.PersonId = 20;

            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            var updateDispositionFile = EntityHelper.CreateDispositionFile(1);

            // Act
            Action act = () => service.Update(1, updateDispositionFile, new List<UserOverrideCode>() { UserOverrideCode.UpdateRegion });

            // Assert
            var ex = act.Should().Throw<ContractorNotInTeamException>();
        }

        [Fact]
        public void Update_IsContractor_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.PimsDispositionFileTeams = new List<PimsDispositionFileTeam>()
            {
                new PimsDispositionFileTeam()
                {
                    DispositionFileTeamId = 100,
                    DispositionFileId = 1,
                    PersonId = 20,
                }
            };

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispositionFile);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispositionFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var contractorUser = EntityHelper.CreateUser(1, Guid.NewGuid(), username: "Test", isContractor: true, regionCode: 1);
            contractorUser.PersonId = 20;

            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);


            // Act
            var result = service.Update(1, dispositionFile, new List<UserOverrideCode>() { UserOverrideCode.UpdateRegion });

            // Assert
            Assert.NotNull(result);
        }

        [Fact]
        public void Update_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var dispFile = EntityHelper.CreateDispositionFile(1);
            dispFile.PimsDispositionSales = new List<PimsDispositionSale>() { new PimsDispositionSale() { SaleFinalAmt = 1 } };

            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetRegion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispFile);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            // Act
            var result = service.Update(1, dispFile, new List<UserOverrideCode>() { UserOverrideCode.UpdateRegion });

            // Assert
            Assert.NotNull(result);
            repository.Verify(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>()), Times.Once);
        }

        [Fact]
        public void Update_Should_Fail_UserOutsideRegion()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(
                Permissions.DispositionEdit);

            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.RegionCode = 2;
            dispositionFile.ConcurrencyControlNumber = 1;
            dispositionFile.PimsDispositionFileTeams = new List<PimsDispositionFileTeam>();

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRegion(It.IsAny<long>())).Returns(2);
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispositionFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository
                .Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>()))
                .Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock
                .Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>()))
                .Returns(true);

            // Act
            Action act = () => service.Update(
                1,
                dispositionFile,
                new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<NotAuthorizedException>();

            repository.Verify(
                x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>()),
                Times.Never);

            repository.Verify(
                x => x.CommitTransaction(),
                Times.Never);
        }

        [Fact]
        public void GetById_Success_UserOutsideRegion()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(
                Permissions.DispositionView);

            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.RegionCode = 2;

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetById(1)).Returns(dispositionFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository
                .Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>()))
                .Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            // Act
            var result = service.GetById(1);

            // Assert
            result.Should().NotBeNull();
            result.RegionCode.Should().Be(2);
        }

        [Fact]
        public void Update_Success_FinalButAdmin()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.SystemAdmin, Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var dispFile = EntityHelper.CreateDispositionFile(1);
            dispFile.DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString();
            dispFile.PimsDispositionSales = new List<PimsDispositionSale>() { new PimsDispositionSale() { SaleFinalAmt = 1 } };

            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetRegion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dispFile);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dispFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            // Act
            var result = service.Update(1, dispFile, new List<UserOverrideCode>() { UserOverrideCode.UpdateRegion, UserOverrideCode.DispositionFileFinalStatus });

            // Assert
            Assert.NotNull(result);
            repository.Verify(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>()), Times.Once);
        }

        [Fact]
        public void Update_Success_AddsNote()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.ConcurrencyControlNumber = 1;
            dspFile.AppCreateUserid = "TESTER";
            dspFile.RegionCode = 1;
            dspFile.PimsDispositionSales = new List<PimsDispositionSale>() { new PimsDispositionSale() { SaleFinalAmt = 1 } };

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            var noteRepository = this._helper.GetService<Mock<INoteRelationshipRepository<PimsDispositionFileNote>>>();
            var lookupRepository = this._helper.GetService<Mock<ILookupRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            repository.Setup(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>())).Returns(dspFile);
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(new PimsDispositionFile()
            {
                RegionCode = 1,
                DispositionFileStatusTypeCode = "CLOSED",
                DispositionFileStatusTypeCodeNavigation = new PimsDispositionFileStatusType() { Description = "Closed" },
            });
            lookupRepository.Setup(x => x.GetAllRegions()).Returns(new List<PimsRegion>() { new PimsRegion() { Code = 4, RegionName = "Cannot determine" } });
            lookupRepository.Setup(x => x.GetAllDispositionFileStatusTypes()).Returns(new PimsDispositionFileStatusType[]{ new PimsDispositionFileStatusType() {
                Id = dspFile.DispositionFileStatusTypeCodeNavigation.Id,
                Description = dspFile.DispositionFileStatusTypeCodeNavigation.Description,
            },});

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            // Act
            var result = service.Update(dspFile.Internal_Id, dspFile, new List<UserOverrideCode>() { UserOverrideCode.UpdateRegion });

            // Assert
            repository.Verify(x => x.Update(It.IsAny<long>(), It.IsAny<PimsDispositionFile>()), Times.Once);
            noteRepository.Verify(x => x.AddNoteRelationship(It.Is<PimsDispositionFileNote>(x => x.DispositionFileId == 1
                    && x.Note.NoteTxt == "Disposition File status changed from Closed to Active")), Times.Once);
        }
        #endregion

        #region UpdateProperties
        [Fact]
        public void UpdateProperties_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.RegionCode = 1;
            dspFile.ConcurrencyControlNumber = 1;

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(dspFile.PimsDispositionFileProperties.ToList());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            service.UpdateProperties(dspFile, new List<UserOverrideCode>());

            // Assert
            filePropertyRepository.Verify(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>()), Times.Once);
        }

        [Fact]
        public void UpdateProperties_MatchProperties_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.ConcurrencyControlNumber = 1;

            var property = EntityHelper.CreateProperty(12345, regionCode: 1);
            dspFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Internal_Id = 1, Property = property } };

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(property);
            propertyRepository.Setup(x => x.GetPropertyRegion(It.IsAny<long>())).Returns(1);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(dspFile.PimsDispositionFileProperties.ToList());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser(1, Guid.NewGuid(), "Test", regionCode: 1));

            var lookupRepository = this._helper.GetService<Mock<ILookupRepository>>();
            lookupRepository.Setup(x => x.GetAllRegions()).Returns(new List<PimsRegion>() { new PimsRegion() { Code = 4, RegionName = "Cannot determine" } });

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.UpdateLocation(It.IsAny<PimsProperty>(), ref It.Ref<PimsProperty>.IsAny, It.IsAny<IEnumerable<UserOverrideCode>>(), false));
            propertyService.Setup(x => x.UpdateFilePropertyLocation<PimsDispositionFileProperty>(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>()));

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            service.UpdateProperties(dspFile, new List<UserOverrideCode>() { UserOverrideCode.AddLocationToProperty });

            // Assert
            filePropertyRepository.Verify(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>()), Times.Once);
            filePropertyRepository.Verify(x => x.Update(It.IsAny<PimsDispositionFileProperty>()), Times.Once);
            propertyService.Verify(x => x.UpdateLocation(It.IsAny<PimsProperty>(), ref It.Ref<PimsProperty>.IsAny, It.IsAny<IEnumerable<UserOverrideCode>>(), false), Times.Once);
            propertyService.Verify(x => x.UpdateFilePropertyLocation<PimsDispositionFileProperty>(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>()), Times.Once);
            propertyService.Verify(x => x.UpdateFilePropertyBoundary<PimsDispositionFileProperty>(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>()), Times.Once);
        }

        [Fact]
        public void UpdateProperties_MatchProperties_Success_NoInternalId()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.ConcurrencyControlNumber = 1;

            var property = EntityHelper.CreateProperty(1, regionCode: 1);
            dspFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Internal_Id = 0, Property = property, PropertyId = 1 } };
            var dispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Internal_Id = 1, Property = property, PropertyId = 1 } };

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(property);
            propertyRepository.Setup(x => x.GetPropertyRegion(It.IsAny<long>())).Returns(1);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(dispositionFileProperties);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser(1, Guid.NewGuid(), "Test", regionCode: 1));

            var lookupRepository = this._helper.GetService<Mock<ILookupRepository>>();
            lookupRepository.Setup(x => x.GetAllRegions()).Returns(new List<PimsRegion>() { new PimsRegion() { Code = 4, RegionName = "Cannot determine" } });

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.UpdateLocation(It.IsAny<PimsProperty>(), ref It.Ref<PimsProperty>.IsAny, It.IsAny<IEnumerable<UserOverrideCode>>(), false));
            propertyService.Setup(x => x.UpdateFilePropertyLocation<PimsDispositionFileProperty>(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>()));

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            var updatedDispositionFile = service.UpdateProperties(dspFile, new List<UserOverrideCode>() { UserOverrideCode.AddLocationToProperty });

            // Assert
            var updatedProperty = updatedDispositionFile.PimsDispositionFileProperties.FirstOrDefault().Internal_Id.Should().Be(1);
        }

        [Fact]
        public void UpdateProperties_MatchProperties_NewProperty_UserOverride()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.ConcurrencyControlNumber = 1;

            var property = EntityHelper.CreateProperty(12345, regionCode: 1);
            dspFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Property = property } };

            PimsDispositionFileProperty updatedDispositionFileProperty = null;

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(dspFile.PimsDispositionFileProperties.ToList());
            filePropertyRepository.Setup(x => x.Add(It.IsAny<PimsDispositionFileProperty>())).Callback<PimsDispositionFileProperty>(x => updatedDispositionFileProperty = x).Returns(dspFile.PimsDispositionFileProperties.FirstOrDefault());

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Throws<KeyNotFoundException>();

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.PopulateNewProperty(It.IsAny<PimsProperty>(), It.IsAny<Boolean>(), It.IsAny<Boolean>())).Returns(new PimsProperty()
            {
                PropertyDataSourceEffectiveDate = DateOnly.FromDateTime(System.DateTime.Now),
                PropertyDataSourceTypeCode = "PMBC",
                PropertyTypeCode = "UNKNOWN",
                PropertyStatusTypeCode = "UNKNOWN",
                SurplusDeclarationTypeCode = "UNKNOWN",
                RegionCode = 1
            });
            propertyService.Setup(x => x.PopulateNewFileProperty(It.IsAny<PimsDispositionFileProperty>())).Returns<PimsDispositionFileProperty>(x => x);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser(1, Guid.NewGuid(), "Test", regionCode: 1));

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            Action act = () => service.UpdateProperties(dspFile, new List<UserOverrideCode>());

            // Assert
            var exception = act.Should().Throw<UserOverrideException>();
            exception.WithMessage("You have added one or more properties to the disposition file that are not in the MOTT Inventory. Do you want to proceed?");
        }

        [Fact]
        public void UpdateProperties_MatchProperties_NewProperty_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.ConcurrencyControlNumber = 1;

            var property = EntityHelper.CreateProperty(12345, regionCode: 1);
            dspFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Property = property } };

            PimsDispositionFileProperty updatedDispositionFileProperty = null;

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(dspFile.PimsDispositionFileProperties.ToList());
            filePropertyRepository.Setup(x => x.Add(It.IsAny<PimsDispositionFileProperty>())).Callback<PimsDispositionFileProperty>(x => updatedDispositionFileProperty = x).Returns(dspFile.PimsDispositionFileProperties.FirstOrDefault());

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Throws<KeyNotFoundException>();

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();
            propertyService.Setup(x => x.PopulateNewProperty(It.IsAny<PimsProperty>(), It.IsAny<Boolean>(), It.IsAny<Boolean>())).Returns(new PimsProperty()
            {
                PropertyDataSourceEffectiveDate = DateOnly.FromDateTime(System.DateTime.Now),
                PropertyDataSourceTypeCode = "PMBC",
                PropertyTypeCode = "UNKNOWN",
                PropertyStatusTypeCode = "UNKNOWN",
                SurplusDeclarationTypeCode = "UNKNOWN",
                RegionCode = 1
            });
            propertyService.Setup(x => x.PopulateNewFileProperty(It.IsAny<PimsDispositionFileProperty>())).Returns<PimsDispositionFileProperty>(x => x);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser(1, Guid.NewGuid(), "Test", regionCode: 1));

            var lookupRepository = this._helper.GetService<Mock<ILookupRepository>>();
            lookupRepository.Setup(x => x.GetAllRegions()).Returns(new List<PimsRegion>() { new PimsRegion() { Code = 4, RegionName = "Cannot determine" } });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            service.UpdateProperties(dspFile, new List<UserOverrideCode>() { UserOverrideCode.DisposingPropertyNotInventoried });

            // Assert
            // since this is a new property, the following default fields should be set.
            var updatedProperty = updatedDispositionFileProperty.Property;
            updatedProperty.PropertyTypeCode.Should().Be("UNKNOWN");
            updatedProperty.PropertyStatusTypeCode.Should().Be("UNKNOWN");
            updatedProperty.SurplusDeclarationTypeCode.Should().Be("UNKNOWN");
            updatedProperty.PropertyDataSourceEffectiveDate.Should().Be(DateOnly.FromDateTime(DateTime.Now));
            updatedProperty.PropertyDataSourceTypeCode.Should().Be("PMBC");
            updatedProperty.IsOwned.Should().Be(false);

            filePropertyRepository.Verify(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>()), Times.Once);
            filePropertyRepository.Verify(x => x.Add(It.IsAny<PimsDispositionFileProperty>()), Times.Once);
            propertyService.Verify(x => x.PopulateNewProperty(It.IsAny<PimsProperty>(), It.IsAny<Boolean>(), It.IsAny<Boolean>()), Times.Once);
            propertyService.Verify(x => x.PopulateNewFileProperty(It.IsAny<PimsDispositionFileProperty>()), Times.Once);
        }

        [Fact]
        public void UpdateProperties_UpdatePropertyFile_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var property = EntityHelper.CreateProperty(12345, regionCode: 1);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Internal_Id = 1, Property = property } };
            dspFile.ConcurrencyControlNumber = 1;

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Internal_Id = 1, Property = property, PropertyName = "updated" } });

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Throws<KeyNotFoundException>();
            propertyRepository.Setup(x => x.GetPropertyRegion(It.IsAny<long>())).Returns(1);

            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser(1, Guid.NewGuid(), "Test", regionCode: 1));

            var lookupRepository = this._helper.GetService<Mock<ILookupRepository>>();
            lookupRepository.Setup(x => x.GetAllRegions()).Returns(new List<PimsRegion>() { new PimsRegion() { Code = 4, RegionName = "Cannot determine" } });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            service.UpdateProperties(dspFile, new List<UserOverrideCode>() { UserOverrideCode.DisposingPropertyNotInventoried });

            // Assert
            filePropertyRepository.Verify(x => x.Update(It.IsAny<PimsDispositionFileProperty>()), Times.Once);
            propertyService.Verify(x => x.UpdateFilePropertyLocation<PimsDispositionFileProperty>(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>()), Times.Once);
            propertyService.Verify(x => x.UpdateFilePropertyBoundary<PimsDispositionFileProperty>(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>()), Times.Once);
        }

        [Fact]
        public void UpdateProperties_RemovePropertyFile_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.RegionCode = 1;
            var property = EntityHelper.CreateProperty(12345);

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Internal_Id = 1, Property = property } });

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), false)).Returns(property);
            propertyRepository.Setup(x => x.GetAllAssociationsCountById(It.IsAny<long>())).Returns(3);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var propertyOperationService = this._helper.GetService<Mock<IPropertyOperationService>>();
            propertyOperationService.Setup(x => x.GetOperationsForProperty(It.IsAny<long>())).Returns(new List<PimsPropertyOperation>());

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            service.UpdateProperties(dspFile, new List<UserOverrideCode>());

            // Assert
            filePropertyRepository.Verify(x => x.Delete(It.IsAny<PimsDispositionFileProperty>()), Times.Once);
            propertyRepository.Verify(x => x.Delete(property), Times.Never);
        }

        [Fact]
        public void UpdateProperties_RemoveProperty_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile(1);
            dspFile.RegionCode = 1;

            var deletedProperty = EntityHelper.CreateProperty(12345);
            deletedProperty.PimsPropertyResearchFiles = new List<PimsPropertyResearchFile>();
            deletedProperty.PimsPropertyLeases = new List<PimsPropertyLease>();
            deletedProperty.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() };

            var updatedDspFile = EntityHelper.CreateDispositionFile(1);
            updatedDspFile.RegionCode = 1;
            updatedDspFile.PimsDispositionFileProperties.Clear();

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Property = deletedProperty } });
            filePropertyRepository.Setup(x => x.GetDispositionFilePropertyRelatedCount(It.IsAny<long>())).Returns(1);

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), false)).Returns(deletedProperty);
            propertyRepository.Setup(x => x.GetAllAssociationsById(It.IsAny<long>())).Returns(deletedProperty);
            propertyRepository.Setup(x => x.GetAllAssociationsCountById(It.IsAny<long>())).Returns(1);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var propertyOperationService = this._helper.GetService<Mock<IPropertyOperationService>>();
            propertyOperationService.Setup(x => x.GetOperationsForProperty(It.IsAny<long>())).Returns(new List<PimsPropertyOperation>());

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            service.UpdateProperties(updatedDspFile, new List<UserOverrideCode>());

            // Assert
            filePropertyRepository.Verify(x => x.Delete(It.IsAny<PimsDispositionFileProperty>()), Times.Once);
            propertyRepository.Verify(x => x.Delete(It.IsAny<PimsProperty>()), Times.Once);
        }

        [Fact]
        public void UpdateProperties_RemoveProperty_Fails_PropertyIsSubdividedOrConsolidated()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile(1);
            dspFile.RegionCode = 1;

            var deletedProperty = EntityHelper.CreateProperty(12345);
            deletedProperty.PimsPropertyResearchFiles = new List<PimsPropertyResearchFile>();
            deletedProperty.PimsPropertyLeases = new List<PimsPropertyLease>();
            deletedProperty.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() };

            var updatedDspFile = EntityHelper.CreateDispositionFile(1);
            updatedDspFile.RegionCode = 1;
            updatedDspFile.PimsDispositionFileProperties.Clear();

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Property = deletedProperty } });
            filePropertyRepository.Setup(x => x.GetDispositionFilePropertyRelatedCount(It.IsAny<long>())).Returns(1);

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), false)).Returns(deletedProperty);
            propertyRepository.Setup(x => x.GetAllAssociationsById(It.IsAny<long>())).Returns(deletedProperty);
            propertyRepository.Setup(x => x.GetAllAssociationsCountById(It.IsAny<long>())).Returns(1);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var propertyOperationService = this._helper.GetService<Mock<IPropertyOperationService>>();
            propertyOperationService.Setup(x => x.GetOperationsForProperty(It.IsAny<long>())).Returns(new List<PimsPropertyOperation>() { new() { Internal_Id = 1, SourcePropertyId = deletedProperty.Internal_Id, SourceProperty = deletedProperty } });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            Action act = () => service.UpdateProperties(updatedDspFile, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<BusinessRuleViolationException>().WithMessage("This property cannot be deleted because it is part of a subdivision or consolidation");
        }

        [Fact]
        public void UpdateProperties_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            var dspFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            // Act
            Action act = () => service.UpdateProperties(dspFile, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            repository.Verify(x => x.GetById(It.IsAny<long>()), Times.Never);
        }

        [Fact]
        public void UpdateProperties_NotAuthorized_Contractor()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var contractorUser = EntityHelper.CreateUser(1, Guid.NewGuid(), username: "Test", isContractor: true);
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(contractorUser);

            // Act
            Action act = () => service.UpdateProperties(dspFile, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<NotAuthorizedException>().WithMessage("Contractor is not assigned to the Disposition File's team or the associated Project's team");
        }

        [Fact]
        public void UpdateProperties_ValidatePropertyRegions_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.ConcurrencyControlNumber = 1;

            var property = EntityHelper.CreateProperty(12345, regionCode: 1);
            dspFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Property = property } };

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(property);
            propertyRepository.Setup(x => x.GetPropertyRegion(It.IsAny<long>())).Returns(1);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(dspFile.PimsDispositionFileProperties.ToList());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser(1, Guid.NewGuid(), "Test", regionCode: 1));

            var lookupRepository = this._helper.GetService<Mock<ILookupRepository>>();
            lookupRepository.Setup(x => x.GetAllRegions()).Returns(new List<PimsRegion>() { new PimsRegion() { Code = 4, RegionName = "Cannot determine" } });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            service.UpdateProperties(dspFile, new List<UserOverrideCode>());

            // Assert
            filePropertyRepository.Verify(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>()), Times.Once);
        }

        [Fact]
        public void UpdateProperties_FinalFile_Error()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.ConcurrencyControlNumber = 1;

            var property = EntityHelper.CreateProperty(12345, regionCode: 1);
            dspFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Property = property } };

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(property);
            propertyRepository.Setup(x => x.GetPropertyRegion(It.IsAny<long>())).Returns(1);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(dspFile.PimsDispositionFileProperties.ToList());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser(1, Guid.NewGuid(), "Test", regionCode: 1));

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            Action act = () => service.UpdateProperties(dspFile, new List<UserOverrideCode>());

            // Assert
            act.Should().Throw<BusinessRuleViolationException>("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        [Fact]
        public void UpdateProperties_ValidatePropertyRegions_Error()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.ConcurrencyControlNumber = 1;

            var property = EntityHelper.CreateProperty(12345, regionCode: 3);
            dspFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>() { new PimsDispositionFileProperty() { Property = property } };

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(property);
            propertyRepository.Setup(x => x.GetPropertyRegion(It.IsAny<long>())).Returns(3);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(dspFile.PimsDispositionFileProperties.ToList());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser(1, Guid.NewGuid(), "Test", regionCode: 1));

            var lookupRepository = this._helper.GetService<Mock<ILookupRepository>>();
            lookupRepository.Setup(x => x.GetAllRegions()).Returns(new List<PimsRegion>() { new PimsRegion() { Code = 4, RegionName = "Cannot determine" } });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            Action act = () => service.UpdateProperties(dspFile, new List<UserOverrideCode>());

            // Assert
            var exception = act.Should().Throw<BadRequestException>();
            exception.WithMessage("You cannot add a property that is outside of your user account region(s).\n\nPlease select a different property or contact admin at pims@gov.bc.ca to add the required region to your user account settings.");
        }

        [Fact]
        public void UpdateProperties_With_New_RetiredProperty_Should_Fail()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.ConcurrencyControlNumber = 1;

            PimsProperty retiredProperty = new PimsProperty()
            {
                PropertyId = 100,
                Pid = 1000,
                IsRetired = true,
            };

            // Simulate update: attempt to add the retired property as a new property
            var newProperties = new List<PimsDispositionFileProperty>
            {
                new PimsDispositionFileProperty() { Property = retiredProperty }
            };
            dspFile.PimsDispositionFileProperties = newProperties;

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(dspFile.PimsDispositionFileProperties.ToList());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(retiredProperty);

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            Action act = () => service.UpdateProperties(dspFile, new List<UserOverrideCode>());

            // Assert
            var ex = act.Should().Throw<BusinessRuleViolationException>();
            ex.WithMessage("New retired property can not be added.");
        }
        public void UpdateProperties_With_Existing_RetiredProperty_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.ConcurrencyControlNumber = 1;

            PimsProperty retiredProperty = new PimsProperty()
            {
                PropertyId = 100,
                Pid = 1000,
                IsRetired = true,
            };

            // Simulate that the retired property is already attached to the file
            dspFile.PimsDispositionFileProperties.Add(new PimsDispositionFileProperty() { Property = retiredProperty });

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetRowVersion(It.IsAny<long>())).Returns(1);
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var filePropertyRepository = this._helper.GetService<Mock<IDispositionFilePropertyRepository>>();
            filePropertyRepository.Setup(x => x.GetPropertiesByDispositionFileId(It.IsAny<long>())).Returns(dspFile.PimsDispositionFileProperties.ToList());

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            propertyRepository.Setup(x => x.GetByPid(It.IsAny<int>(), true)).Returns(retiredProperty);

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditProperties(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            var locationSolver = this._helper.GetService<Mock<IFilePropertyLocationUpdateSolver>>();
            locationSolver.Setup(x => x.CanEditFilePropertyLocation(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);
            locationSolver.Setup(x => x.CanEditFilePropertyBoundary(It.IsAny<PimsDispositionFileProperty>(), It.IsAny<PimsDispositionFileProperty>())).Returns(true);

            // Act
            Action act = () => service.UpdateProperties(dspFile, new List<UserOverrideCode>());

            // Assert
            // Should NOT throw exception, since retired property is already attached
            act.Should().NotThrow();
        }
        #endregion


        #region GetTeamMembers
        [Fact]
        public void GetTeamMembers_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView, Permissions.ContactView);

            var dispFile = EntityHelper.CreateDispositionFile();
            var person = EntityHelper.CreatePerson(1, "tester", "chester");
            var org = EntityHelper.CreateOrganization(1, "tester org");
            List<PimsDispositionFileTeam> allTeamMembers = new()
            {
                new() { DispositionFileId = dispFile.Internal_Id, PersonId = person.Internal_Id, Person = person },
                new() { DispositionFileId = dispFile.Internal_Id, OrganizationId = org.Internal_Id, Organization = org }
            };

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetTeamMembers(It.IsAny<UserContextModel>())).Returns(allTeamMembers);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            var user = EntityHelper.CreateUser("Test");
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(user);

            // Act
            var result = service.GetTeamMembers();

            // Assert
            result.Should().HaveCount(2);
            repository.Verify(
                x => x.GetTeamMembers(It.Is<UserContextModel>(uc => uc.PersonId == user.PersonId)),
                Times.Once,
                "The GetTeamMembers method should pass the correct UserContextModel to the repository."
            );
        }

        [Fact]
        public void GetTeamMembers_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            var dispFile = EntityHelper.CreateDispositionFile();

            // Act
            Action act = () => service.GetTeamMembers();

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        #endregion

        #region Checklist
        [Fact]
        public void GetChecklist_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);

            var dspFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFileChecklistRepository>>();
            var dispositionRepository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>())).Returns(dspFile.PimsDispositionChecklistItems.ToList());
            dispositionRepository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            // Act
            var result = service.GetChecklistItems(1);

            // Assert
            repository.Verify(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>()), Times.Once);
        }

        [Fact]
        public void GetChecklist_Append_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);

            var dspFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFileChecklistRepository>>();
            var dispositionRepository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionChecklistItem>());
            repository.Setup(x => x.GetAllChecklistItemTypes()).Returns(new List<PimsDspChklstItemType>() { new PimsDspChklstItemType() { DspChklstItemTypeCode = "TEST" } });
            dispositionRepository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            // Act
            var result = service.GetChecklistItems(1);

            // Assert
            repository.Verify(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>()), Times.Once);
            result.Count().Should().Be(1);
            result.FirstOrDefault().DspChklstItemTypeCode.Should().Be("TEST");
            result.FirstOrDefault().ChklstItemStatusTypeCode.Should().Be(ChecklistItemStatusTypes.INCOMP.ToString());
        }

        [Fact]
        public void GetChecklist_Append_IgnoreDspFileByStatus()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);

            var dspFile = EntityHelper.CreateDispositionFile(1);
            dspFile.DispositionFileStatusTypeCode = "COMPLT";

            var repository = this._helper.GetService<Mock<IDispositionFileChecklistRepository>>();
            var dispositionRepository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionChecklistItem>());
            repository.Setup(x => x.GetAllChecklistItemTypes()).Returns(new List<PimsDspChklstItemType>() { new PimsDspChklstItemType() { DspChklstItemTypeCode = "TEST" } });
            dispositionRepository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            // Act
            var result = service.GetChecklistItems(1);

            // Assert
            repository.Verify(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>()), Times.Once);
            result.Count().Should().Be(0);
        }

        [Fact]
        public void GetChecklist_Append_IgnoreItemByDate()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);

            var dspFile = EntityHelper.CreateDispositionFile(1);
            dspFile.AppCreateTimestamp = new DateTime(2023, 1, 1);

            var repository = this._helper.GetService<Mock<IDispositionFileChecklistRepository>>();
            var dispositionRepository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>())).Returns(new List<PimsDispositionChecklistItem>());
            repository.Setup(x => x.GetAllChecklistItemTypes()).Returns(new List<PimsDspChklstItemType>() { new PimsDspChklstItemType() { DspChklstItemTypeCode = "TEST", EffectiveDate = new DateOnly(2024, 1, 1) } });
            dispositionRepository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            // Act
            var result = service.GetChecklistItems(1);

            // Assert
            repository.Verify(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>()), Times.Once);
            result.Count().Should().Be(0);
        }

        [Fact]
        public void GetChecklist_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            var dspFile = EntityHelper.CreateDispositionFile();

            // Act
            Action act = () => service.GetChecklistItems(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void UpdateChecklist_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);

            var checklistItems = new List<PimsDispositionChecklistItem>() { new PimsDispositionChecklistItem() { Internal_Id = 1, ChklstItemStatusTypeCode = ChecklistItemStatusTypes.COMPLT.ToString() } };
            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.RegionCode = 1;

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var fileChecklistRepository = this._helper.GetService<Mock<IDispositionFileChecklistRepository>>();
            fileChecklistRepository.Setup(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>()))
                .Returns(new List<PimsDispositionChecklistItem>() { new PimsDispositionChecklistItem() { Internal_Id = 1, ChklstItemStatusTypeCode = ChecklistItemStatusTypes.INCOMP.ToString() } });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditChecklists(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            // Act
            service.UpdateChecklistItems(checklistItems);

            // Assert
            fileChecklistRepository.Verify(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>()), Times.Once);
            fileChecklistRepository.Verify(x => x.Update(It.IsAny<PimsDispositionChecklistItem>()), Times.Once);
            repository.Verify(x => x.GetById(It.IsAny<long>()), Times.Exactly(2));
        }

        [Fact]
        public void UpdateChecklist_FinalFile()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);

            var checklistItems = new List<PimsDispositionChecklistItem>() { new PimsDispositionChecklistItem() { Internal_Id = 1, ChklstItemStatusTypeCode = ChecklistItemStatusTypes.COMPLT.ToString() } };
            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.RegionCode = 1;

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var fileChecklistRepository = this._helper.GetService<Mock<IDispositionFileChecklistRepository>>();
            fileChecklistRepository.Setup(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>()))
                .Returns(new List<PimsDispositionChecklistItem>() { new PimsDispositionChecklistItem() { Internal_Id = 1, ChklstItemStatusTypeCode = ChecklistItemStatusTypes.INCOMP.ToString() } });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditChecklists(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            // Act
            Action act = () => service.UpdateChecklistItems(checklistItems);

            // Assert
            act.Should().Throw<BusinessRuleViolationException>("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        [Fact]
        public void UpdateChecklist_NoEmptyList()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);

            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.DispositionFileStatusTypeCode = "ACTIV";
            dspFile.PimsDispositionChecklistItems = new List<PimsDispositionChecklistItem>() { new PimsDispositionChecklistItem() { Internal_Id = 999, ChklstItemStatusTypeCode = ChecklistItemStatusTypes.COMPLT.ToString() } };

            var acqRepository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            acqRepository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var fileChecklistRepository = this._helper.GetService<Mock<IDispositionFileChecklistRepository>>();
            fileChecklistRepository.Setup(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>()))
                .Returns(new List<PimsDispositionChecklistItem>() { new PimsDispositionChecklistItem() { Internal_Id = 1, ChklstItemStatusTypeCode = ChecklistItemStatusTypes.INCOMP.ToString() } });

            // Act
            Action act = () => service.UpdateChecklistItems(new List<PimsDispositionChecklistItem>());

            // Assert
            act.Should().Throw<BadRequestException>();

            fileChecklistRepository.Verify(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>()), Times.Never);
            fileChecklistRepository.Verify(x => x.Update(It.IsAny<PimsDispositionChecklistItem>()), Times.Never);
        }

        [Fact]
        public void UpdateChecklist_ItemNotFound()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);

            var checklistItems = new List<PimsDispositionChecklistItem>() { new PimsDispositionChecklistItem() { Internal_Id = 999, ChklstItemStatusTypeCode = ChecklistItemStatusTypes.COMPLT.ToString() } };
            var dspFile = EntityHelper.CreateDispositionFile();
            dspFile.RegionCode = 1;
            dspFile.DispositionFileStatusTypeCode = "ACTIV";

            var acqRepository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            acqRepository.Setup(x => x.GetById(It.IsAny<long>())).Returns(dspFile);

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var fileChecklistRepository = this._helper.GetService<Mock<IDispositionFileChecklistRepository>>();
            fileChecklistRepository.Setup(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>()))
                .Returns(new List<PimsDispositionChecklistItem>() { new PimsDispositionChecklistItem() { Internal_Id = 1, ChklstItemStatusTypeCode = ChecklistItemStatusTypes.INCOMP.ToString() } });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.GetCurrentDispositionStatus(It.IsAny<string>())).Returns(DispositionFileStatusTypes.ACTIVE);
            statusMock.Setup(x => x.CanEditChecklists(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            // Act
            Action act = () => service.UpdateChecklistItems(checklistItems);

            // Assert
            act.Should().Throw<BadRequestException>();

            fileChecklistRepository.Verify(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>()), Times.Once);
            fileChecklistRepository.Verify(x => x.Update(It.IsAny<PimsDispositionChecklistItem>()), Times.Never);
        }

        [Fact]
        public void UpdateChecklist_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            var checklistItems = new List<PimsDispositionChecklistItem>() { new PimsDispositionChecklistItem() { Internal_Id = 1, ChklstItemStatusTypeCode = ChecklistItemStatusTypes.COMPLT.ToString() } };
            var dspFile = EntityHelper.CreateDispositionFile();

            var repository = this._helper.GetService<Mock<IDispositionFileChecklistRepository>>();
            repository.Setup(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>())).Returns(dspFile.PimsDispositionChecklistItems.ToList());

            // Act
            Action act = () => service.UpdateChecklistItems(checklistItems);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            repository.Verify(x => x.GetAllChecklistItemsByDispositionFileId(It.IsAny<long>()), Times.Never);
        }
        #endregion

        #region Appraisal

        [Fact]
        public void GetDispositionAppraisal_Should_Fail_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            // Act
            Action act = () => service.GetDispositionFileAppraisal(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void AddDispositionFileAppraisal_Should_Fail_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            // Act
            Action act = () => service.AddDispositionFileAppraisal(1, new()
            {
                DispositionFileId = 1,
                DispositionAppraisalId = 0,
            });

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void AddDispositionFileAppraisal_Should_Fail_Invalid_DispositionFileId()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns((PimsDispositionFile)null);


            // Act
            Action act = () => service.AddDispositionFileAppraisal(1, new()
            {
                DispositionFileId = 1,
                DispositionAppraisalId = 0,
            });

            // Assert
            act.Should().Throw<BadRequestException>();
        }

        [Fact]
        public void AddDispositionFileAppraisal_Should_Fail_Invalid_AppraisalId()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                RegionCode = 1,
            });

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            // Act
            Action act = () => service.AddDispositionFileAppraisal(1, new()
            {
                DispositionFileId = 10,
                DispositionAppraisalId = 0,
            });

            // Assert
            act.Should().Throw<BadRequestException>();
        }

        [Fact]
        public void AddDispositionFileAppraisal_Should_Fail_Appraisal_Exists()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                RegionCode = 1,
                PimsDispositionAppraisals = new List<PimsDispositionAppraisal>() {
                    new PimsDispositionAppraisal()
                    {
                        DispositionAppraisalId = 100,
                        DispositionFileId = 1,
                    },
                },
            });

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            // Act
            Action act = () => service.AddDispositionFileAppraisal(1, new()
            {
                DispositionFileId = 1,
            });

            // Assert
            act.Should().Throw<DuplicateEntityException>();
        }

        [Fact]
        public void AddDispositionFileAppraisal_Fail_FinalFile()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                RegionCode = 1,
                PimsDispositionAppraisals = new List<PimsDispositionAppraisal>() { },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.ACTIVE.ToString()
            });

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            // Act
            Action act = () => service.AddDispositionFileAppraisal(1, new()
            {
                DispositionFileId = 1,
                DispositionAppraisalId = 0,
            });

            // Assert
            act.Should().Throw<BusinessRuleViolationException>("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        [Fact]
        public void AddDispositionFileAppraisal_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                RegionCode = 1,
                PimsDispositionAppraisals = new List<PimsDispositionAppraisal>() { },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.ACTIVE.ToString()
            });

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            repository.Setup(x => x.AddDispositionFileAppraisal(It.IsAny<PimsDispositionAppraisal>())).Returns(new PimsDispositionAppraisal()
            {
                DispositionFileId = 1,
                DispositionAppraisalId = 100,
            });


            // Act
            var result = service.AddDispositionFileAppraisal(1, new()
            {
                DispositionFileId = 1,
                DispositionAppraisalId = 0,
            });

            // Assert
            Assert.NotNull(result);
            repository.Verify(x => x.AddDispositionFileAppraisal(It.IsAny<PimsDispositionAppraisal>()), Times.Once);
        }

        [Fact]
        public void UpdateDispositionFileAppraisal_Fail_FinalFile()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                PimsDispositionAppraisals = new List<PimsDispositionAppraisal>() { new PimsDispositionAppraisal() { DispositionAppraisalId = 1 } },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.ACTIVE.ToString()
            });

            // Act
            Action act = () => service.UpdateDispositionFileAppraisal(1, 1, new()
            {
                DispositionFileId = 1,
                DispositionAppraisalId = 1,
            });

            // Assert
            act.Should().Throw<BusinessRuleViolationException>("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        #endregion

        #region Offers

        [Fact]
        public void GetDispositionOfferById_Should_Fail_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            // Act
            Action act = () => service.GetDispositionOfferById(1, 100);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void GetDispositionOfferById_Should_Fail_Invalid_DispositionFileId()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);
            var dispFile = EntityHelper.CreateDispositionFile(1);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns((PimsDispositionFile)null);

            // Act
            Action act = () => service.GetDispositionOfferById(1, 100);

            // Assert
            act.Should().Throw<BadRequestException>();
        }

        [Fact]
        public void GetDispositionOfferById_Should_Fail_Invalid_OfferFileId()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var dispFile = EntityHelper.CreateDispositionFile(1);
            dispFile.PimsDispositionOffers = new List<PimsDispositionOffer>()
            {
                new PimsDispositionOffer()
                {
                    DispositionOfferId = 10,
                    DispositionFileId = 1,
                },
            };

            repository.Setup(x => x.GetById(1)).Returns(dispFile);

            // Act
            Action act = () => service.GetDispositionOfferById(1, 100);

            // Assert
            act.Should().Throw<BadRequestException>();
        }

        [Fact]
        public void AddDispositionFileOffer_Should_Fail_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            // Act
            Action act = () => service.AddDispositionFileOffer(1, new()
            {
                DispositionFileId = 1,
                DispositionOfferId = 0,
            });

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void AddDispositionFileOffer_Should_Fail_Invalid_DispositionFileId()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns((PimsDispositionFile)null);


            // Act
            Action act = () => service.AddDispositionFileOffer(1, new()
            {
                DispositionFileId = 1,
                DispositionOfferId = 0,
            });

            // Assert
            act.Should().Throw<BadRequestException>();
        }

        [Fact]
        public void AddDispositionFileOffer_Should_Fail_Invalid_OfferId()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
            });


            // Act
            Action act = () => service.AddDispositionFileOffer(1, new()
            {
                DispositionFileId = 10,
                DispositionOfferId = 0,
            });

            // Assert
            act.Should().Throw<BadRequestException>();
        }

        [Fact]
        public void AddDispositionFileOffer_Should_Fail_Invalid_Accepted_Exists()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                PimsDispositionOffers = new List<PimsDispositionOffer>()
                {
                    new PimsDispositionOffer()
                    {
                        DispositionOfferId = 10,
                        DispositionFileId = 1,
                        DispositionOfferStatusTypeCode = EnumDispositionOfferStatusTypeCode.ACCCEPTED.ToString(),
                    }
                },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.ACTIVE.ToString(),
            });

            // Act
            Action act = () => service.AddDispositionFileOffer(1, new()
            {
                DispositionFileId = 1,
                DispositionOfferId = 0,
                DispositionOfferStatusTypeCode = "ACCCEPTED"
            });

            // Assert
            act.Should().Throw<DuplicateEntityException>();
        }

        [Fact]
        public void AddDispositionFileOffer_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                RegionCode = 1,
                PimsDispositionOffers = new List<PimsDispositionOffer>()
                {
                    new PimsDispositionOffer()
                    {
                        DispositionOfferId = 10,
                        DispositionFileId = 1,
                        DispositionOfferStatusTypeCode = EnumDispositionOfferStatusTypeCode.REJECTED.ToString(),
                    }
                },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.ACTIVE.ToString(),
            });
            repository.Setup(x => x.AddDispositionOffer(It.IsAny<PimsDispositionOffer>())).Returns(new PimsDispositionOffer()
            {
                DispositionFileId = 1,
                DispositionOfferId = 11
            });

            // Act
            var result = service.AddDispositionFileOffer(1, new()
            {
                DispositionFileId = 1,
                DispositionOfferId = 0,
                DispositionOfferStatusTypeCode = "OPEN"
            });

            // Assert
            Assert.NotNull(result);
            repository.Verify(x => x.AddDispositionOffer(It.IsAny<PimsDispositionOffer>()), Times.Once);
        }

        [Fact]
        public void AddDispositionFileOffer_Fail_Final_SystemAdmin()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.SystemAdmin);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                PimsDispositionOffers = new List<PimsDispositionOffer>()
                {
                    new PimsDispositionOffer()
                    {
                        DispositionOfferId = 10,
                        DispositionFileId = 1,
                        DispositionOfferStatusTypeCode = EnumDispositionOfferStatusTypeCode.REJECTED.ToString(),
                    }
                },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString(),
            });
            repository.Setup(x => x.AddDispositionOffer(It.IsAny<PimsDispositionOffer>())).Returns(new PimsDispositionOffer()
            {
                DispositionFileId = 1,
                DispositionOfferId = 11
            });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            // Act
            Action act = () => service.AddDispositionFileOffer(1, new()
            {
                DispositionFileId = 1,
                DispositionOfferId = 0,
                DispositionOfferStatusTypeCode = "OPEN"
            });

            // Assert
            act.Should().Throw<BusinessRuleViolationException>();
        }

        [Fact]
        public void UpdateDispositionFileOffer_Should_Fail_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            // Act
            Action act = () => service.UpdateDispositionFileOffer(1, 10, new()
            {
                DispositionFileId = 1,
                DispositionOfferId = 10,
            });

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void UpdateDispositionFileOffer_Should_Fail_Invalid_DispositionFileId()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns((PimsDispositionFile)null);

            // Act
            Action act = () => service.UpdateDispositionFileOffer(1, 10, new()
            {
                DispositionFileId = 1,
                DispositionOfferId = 0,
            });

            // Assert
            act.Should().Throw<BadRequestException>();
        }

        [Fact]
        public void UpdateDispositionFileOffer_Should_Fail_Invalid_OfferId()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
            });


            // Act
            Action act = () => service.AddDispositionFileOffer(1, new()
            {
                DispositionFileId = 10,
                DispositionOfferId = 0,
            });

            // Assert
            act.Should().Throw<BadRequestException>();
        }

        [Fact]
        public void UpdateDispositionFileOffer_Should_Fail_Invalid_Accepted_Exists()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                PimsDispositionOffers = new List<PimsDispositionOffer>()
                {
                    new PimsDispositionOffer()
                    {
                        DispositionOfferId = 10,
                        DispositionFileId = 1,
                        DispositionOfferStatusTypeCode = EnumDispositionOfferStatusTypeCode.ACCCEPTED.ToString(),
                    },
                    new PimsDispositionOffer()
                    {
                        DispositionOfferId = 11,
                        DispositionFileId = 1,
                        DispositionOfferStatusTypeCode = EnumDispositionOfferStatusTypeCode.OPEN.ToString(),
                    }
                }
            });

            // Act
            Action act = () => service.UpdateDispositionFileOffer(1, 11, new()
            {
                DispositionFileId = 1,
                DispositionOfferId = 11,
                DispositionOfferStatusTypeCode = "ACCCEPTED"
            });

            // Assert
            act.Should().Throw<DuplicateEntityException>();
        }

        [Fact]
        public void AddDispositionFileOffer_Should_Fail_Final()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                PimsDispositionOffers = new List<PimsDispositionOffer>()
                {
                    new PimsDispositionOffer()
                    {
                        DispositionOfferId = 10,
                        DispositionFileId = 1,
                        DispositionOfferStatusTypeCode = EnumDispositionOfferStatusTypeCode.REJECTED.ToString(),
                    }
                },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString(),
            });
            repository.Setup(x => x.AddDispositionOffer(It.IsAny<PimsDispositionOffer>())).Returns(new PimsDispositionOffer()
            {
                DispositionFileId = 1,
                DispositionOfferId = 11
            });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            // Act
            Action act = () => service.AddDispositionFileOffer(1, new()
            {
                DispositionFileId = 1,
                DispositionOfferId = 0,
                DispositionOfferStatusTypeCode = "OPEN"
            });

            // Assert
            var exception = act.Should().Throw<BusinessRuleViolationException>();
            exception.WithMessage("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        [Fact]
        public void UpdateDispositionFileOffer_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                RegionCode = 1,
                PimsDispositionOffers = new List<PimsDispositionOffer>()
                {
                    new PimsDispositionOffer()
                    {
                        DispositionOfferId = 10,
                        DispositionFileId = 1,
                        DispositionOfferStatusTypeCode = EnumDispositionOfferStatusTypeCode.COLLAPSED.ToString(),
                    },
                    new PimsDispositionOffer()
                    {
                        DispositionOfferId = 11,
                        DispositionFileId = 1,
                        DispositionOfferStatusTypeCode = EnumDispositionOfferStatusTypeCode.OPEN.ToString(),
                    }
                }
            });
            repository.Setup(x => x.UpdateDispositionOffer(It.IsAny<PimsDispositionOffer>())).Returns(new PimsDispositionOffer()
            {
                DispositionFileId = 1,
                DispositionOfferId = 11
            });

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            // Act
            var result = service.UpdateDispositionFileOffer(1, 11, new()
            {
                DispositionFileId = 1,
                DispositionOfferId = 11,
                DispositionOfferStatusTypeCode = "OPEN"
            });

            // Assert
            Assert.NotNull(result);
            repository.Verify(x => x.UpdateDispositionOffer(It.IsAny<PimsDispositionOffer>()), Times.Once);
        }

        [Fact]
        public void UpdateDispositionFileOffer_Fails_Final_SystemAdmin()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.SystemAdmin);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                PimsDispositionOffers = new List<PimsDispositionOffer>()
                {
                    new PimsDispositionOffer()
                    {
                        DispositionOfferId = 10,
                        DispositionFileId = 1,
                        DispositionOfferStatusTypeCode = EnumDispositionOfferStatusTypeCode.COLLAPSED.ToString(),
                    },
                    new PimsDispositionOffer()
                    {
                        DispositionOfferId = 11,
                        DispositionFileId = 1,
                        DispositionOfferStatusTypeCode = EnumDispositionOfferStatusTypeCode.OPEN.ToString(),
                    }
                },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString(),
            });
            repository.Setup(x => x.UpdateDispositionOffer(It.IsAny<PimsDispositionOffer>())).Returns(new PimsDispositionOffer()
            {
                DispositionFileId = 1,
                DispositionOfferId = 11
            });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            // Act
            Action act = () => service.UpdateDispositionFileOffer(1, 11, new()
            {
                DispositionFileId = 1,
                DispositionOfferId = 11,
                DispositionOfferStatusTypeCode = "OPEN"
            });

            // Assert
            act.Should().Throw<BusinessRuleViolationException>();
        }

        [Fact]
        public void UpdateDispositionFileOffer_Should_Fail_Final_SystemAdmin()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                PimsDispositionOffers = new List<PimsDispositionOffer>()
                {
                    new PimsDispositionOffer()
                    {
                        DispositionOfferId = 10,
                        DispositionFileId = 1,
                        DispositionOfferStatusTypeCode = EnumDispositionOfferStatusTypeCode.COLLAPSED.ToString(),
                    },
                    new PimsDispositionOffer()
                    {
                        DispositionOfferId = 11,
                        DispositionFileId = 1,
                        DispositionOfferStatusTypeCode = EnumDispositionOfferStatusTypeCode.OPEN.ToString(),
                    }
                },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString(),
            });
            repository.Setup(x => x.UpdateDispositionOffer(It.IsAny<PimsDispositionOffer>())).Returns(new PimsDispositionOffer()
            {
                DispositionFileId = 1,
                DispositionOfferId = 11
            });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            // Act
            Action act = () => service.UpdateDispositionFileOffer(1, 11, new()
            {
                DispositionFileId = 1,
                DispositionOfferId = 11,
                DispositionOfferStatusTypeCode = "OPEN"
            });

            // Assert
            var exception = act.Should().Throw<BusinessRuleViolationException>();
            exception.WithMessage("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        [Fact]
        public void DeleteDispositionFileOffer_Fail_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            // Act
            Action act = () => service.DeleteDispositionFileOffer(1, 10);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void DeleteDispositionFileOffer_Fail_FinalFile()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();
            repository.Setup(x => x.GetById(It.IsAny<long>())).Returns(EntityHelper.CreateDispositionFile(1));

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            // Act
            Action act = () => service.DeleteDispositionFileOffer(1, 10);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        #region Export

        [Fact]
        public void GetDispositionFileExport_NoPermissions()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();
            var filter = new DispositionFilter();

            // Act
            Action act = () => service.GetDispositionFileExport(filter);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void GetDispositionFileExport_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var filter = new DispositionFilter();
            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            repository.Setup(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()))
                        .Returns(new List<PimsDispositionFile>()
                        {
                            dispositionFile,
                        });

            var userRepository = _helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            // Act
            var result = service.GetDispositionFileExport(filter);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(1, result.Count());
            repository.Verify(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()), Times.Once);
        }

        [Fact]
        public void GetDispositionFileExport_Success_Project()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var filter = new DispositionFilter();
            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.Project = EntityHelper.CreateProject(2, "TEST", "Test");
            repository.Setup(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()))
                        .Returns(new List<PimsDispositionFile>()
                        {
                            dispositionFile,
                        });

            var userRepository = _helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            // Act
            var result = service.GetDispositionFileExport(filter);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(1, result.Count());
            repository.Verify(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()), Times.Once);
            result.FirstOrDefault().Project.Should().Be("TEST Test");
        }

        [Fact]
        public void GetDispositionFileExport_Success_Properties()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var filter = new DispositionFilter();
            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.FileNumber = "10-25-2023";
            dispositionFile.PimsDispositionFileProperties = new List<PimsDispositionFileProperty>()
            {
                new PimsDispositionFileProperty()
                {
                    DispositionFileId = 1,
                    PropertyId = 100,
                    Property = new PimsProperty()
                    {
                        PropertyId = 100,
                        Pid = 8000,
                        Address = EntityHelper.CreateAddress(1)
                    },
                },
                new PimsDispositionFileProperty()
                {
                    DispositionFileId = 1,
                    PropertyId = 200,
                    Property = new PimsProperty()
                    {
                        PropertyId = 200,
                        Pid = 9000,
                    },
                },
            };

            repository.Setup(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()))
                        .Returns(new List<PimsDispositionFile>()
                        {
                            dispositionFile,
                        });

            var userRepository = _helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            // Act
            var result = service.GetDispositionFileExport(filter);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(1, result.Count());
            Assert.Equal("1234 St BC desc V9V9V9", result[0].CivicAddress);
            Assert.Equal("D-10-25-2023", result[0].FileNumber);
            Assert.Equal("000-008-000|000-009-000", result[0].Pid);
            repository.Verify(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()), Times.Once);
        }

        [Fact]
        public void GetDispositionFileExport_Success_Team()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var filter = new DispositionFilter();
            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.FileNumber = "10-25-2023";
            dispositionFile.PimsDispositionFileTeams = new List<PimsDispositionFileTeam>()
            {
                new PimsDispositionFileTeam()
                {
                    Person = EntityHelper.CreatePerson(1, "first", "last"),
                    PersonId = 1,
                    DspFlTeamProfileTypeCodeNavigation = new PimsDspFlTeamProfileType() { Description = "person role"}
                },
                new PimsDispositionFileTeam()
                {
                    Organization = EntityHelper.CreateOrganization(1, "org"),
                    DspFlTeamProfileTypeCodeNavigation = new PimsDspFlTeamProfileType() { Description = "org role"}
                },
                new PimsDispositionFileTeam()
                {
                    DspFlTeamProfileTypeCodeNavigation = new PimsDspFlTeamProfileType() { Description = "primary role"},
                    Organization = EntityHelper.CreateOrganization(2, "org2"),
                    PrimaryContact = EntityHelper.CreatePerson(2, "primary", "contact")
                }
            };

            repository.Setup(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()))
                        .Returns(new List<PimsDispositionFile>()
                        {
                            dispositionFile,
                        });

            var userRepository = _helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            // Act
            var result = service.GetDispositionFileExport(filter);

            // Assert
            Assert.NotNull(result);
            result.FirstOrDefault().TeamMembers.Should().Be("last first (person role)|org (Role: org role, Primary: N/A)|org2 (Role: primary role, Primary: contact primary)");
            repository.Verify(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()), Times.Once);
        }

        [Fact]
        public void GetDispositionFileExport_Success_Appraisals_Empty()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var filter = new DispositionFilter();
            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.FileNumber = "10-25-2023";
            dispositionFile.PimsDispositionAppraisals = new List<PimsDispositionAppraisal>();

            repository.Setup(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()))
                        .Returns(new List<PimsDispositionFile>()
                        {
                            dispositionFile,
                        });

            var userRepository = _helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            // Act
            var result = service.GetDispositionFileExport(filter);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(1, result.Count());
            repository.Verify(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()), Times.Once);
        }

        [Fact]
        public void GetDispositionFileExport_Success_Appraisals()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var filter = new DispositionFilter();
            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.FileNumber = "10-25-2023";
            dispositionFile.PimsDispositionAppraisals = new List<PimsDispositionAppraisal>() { new PimsDispositionAppraisal()
            {
                AppraisedAmt = 1,
                BcaRollYear = 2,
                ListPriceAmt = 3,
                BcaValueAmt = 4,
                AppraisalDt = new DateOnly(2000,1,1),
            } };

            repository.Setup(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()))
                        .Returns(new List<PimsDispositionFile>()
                        {
                            dispositionFile,
                        });

            var userRepository = _helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            // Act
            var result = service.GetDispositionFileExport(filter);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(1, result.Count());
            var row = result[0];
            row.AppraisalValue.Should().Be(1);
            row.RollYear.Should().Be("2");
            row.ListPrice.Should().Be(3);
            row.AssessmentValue.Should().Be(4);
            row.AppraisalDate.Should().Be("01-Jan-2000");

            repository.Verify(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()), Times.Once);
        }

        [Fact]
        public void GetDispositionFileExport_Success_Sales_Empty()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var filter = new DispositionFilter();
            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.FileNumber = "10-25-2023";
            dispositionFile.PimsDispositionSales = new List<PimsDispositionSale>();

            repository.Setup(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()))
                        .Returns(new List<PimsDispositionFile>()
                        {
                            dispositionFile,
                        });

            var userRepository = _helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            // Act
            var result = service.GetDispositionFileExport(filter);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(1, result.Count());
            repository.Verify(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()), Times.Once);
        }

        [Fact]
        public void GetDispositionFileExport_Success_Sales()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var filter = new DispositionFilter();
            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.FileNumber = "10-25-2023";
            dispositionFile.PimsDispositionSales = new List<PimsDispositionSale>() { new PimsDispositionSale()
            {
               NetBookAmt = 1,
               GstCollectedAmt = 2,
               RealtorCommissionAmt = 3,
               RemediationAmt = 4,
               SaleFinalAmt = 5,
               SppAmt = 6,
               TotalCostAmt = 7,
               SaleCompletionDt = new DateOnly(2000,1,1),
               SaleFiscalYear = 2001,
            } };

            repository.Setup(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()))
                        .Returns(new List<PimsDispositionFile>()
                        {
                            dispositionFile,
                        });

            var userRepository = _helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            // Act
            var result = service.GetDispositionFileExport(filter);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(1, result.Count());
            var row = result[0];
            row.NetBookValue.Should().Be(1);
            row.GstCollected.Should().Be(2);
            row.RealtorCommission.Should().Be(3);
            row.RemediationCost.Should().Be(4);
            row.FinalSalePrice.Should().Be(5);
            row.SppAmount.Should().Be(6);
            row.TotalCostOfSale.Should().Be(7);
            row.NetBeforeSpp.Should().Be(-8);
            row.NetAfterSpp.Should().Be(-14);
            row.TotalCostOfSale.Should().Be(7);
            row.FiscalYearOfSale.Should().Be("2001");
            row.SaleCompletionDate.Should().Be("01-Jan-2000");

            repository.Verify(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()), Times.Once);
        }

        [Fact]
        public void GetDispositionFileExport_Success_Sales_Purchasers()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionView);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var filter = new DispositionFilter();
            var dispositionFile = EntityHelper.CreateDispositionFile(1);
            dispositionFile.FileNumber = "10-25-2023";
            dispositionFile.PimsDispositionSales = new List<PimsDispositionSale>() { new PimsDispositionSale()
            {
               PimsDispositionPurchasers = new List<PimsDispositionPurchaser>()
               {
                   new PimsDispositionPurchaser()
                   {
                       Person = EntityHelper.CreatePerson(1, "first", "last"),
                       PersonId = 1,
                   },
                   new PimsDispositionPurchaser()
                   {
                       Organization = EntityHelper.CreateOrganization(1, "org"),
                   },
                   new PimsDispositionPurchaser()
                   {
                       Organization = EntityHelper.CreateOrganization(1, "org2"),
                       PrimaryContact = EntityHelper.CreatePerson(2, "primary", "contact")
                   },
               }
            } };

            repository.Setup(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()))
                        .Returns(new List<PimsDispositionFile>()
                        {
                            dispositionFile,
                        });

            var userRepository = _helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test"));

            // Act
            var result = service.GetDispositionFileExport(filter);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(1, result.Count());
            var row = result[0];
            row.PurchaserNames.Should().Be("last first|org (Primary: N/A)|org2 (Primary: contact primary)");

            repository.Verify(x => x.GetDispositionFileExportDeep(It.IsAny<DispositionFilter>(), It.IsAny<UserContextModel>()), Times.Once);
        }

        #endregion

        #endregion

        #region Sale

        [Fact]
        public void GetDisposition_Sale_Should_Fail_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            // Act
            Action act = () => service.GetDispositionFileSale(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void AddDispositionFile_Sale_Should_Fail_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            // Act
            Action act = () => service.AddDispositionFileSale(new()
            {
                DispositionFileId = 1,
                DispositionSaleId = 1,
            });

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void AddDispositionFile_Sale_Should_Fail_Sale_Exists()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                RegionCode = 1,
                PimsDispositionSales = new List<PimsDispositionSale>() {
                    new PimsDispositionSale()
                    {
                        DispositionSaleId = 10,
                        DispositionFileId = 1,
                    },
                },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.ACTIVE.ToString(),
            });

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            // Act
            Action act = () => service.AddDispositionFileSale(new()
            {
                DispositionFileId = 1,
            });

            // Assert
            act.Should().Throw<DuplicateEntityException>();
        }

        [Fact]
        public void AddDispositionFile_Sale_Should_Fail_Final()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                PimsDispositionOffers = new List<PimsDispositionOffer>() { },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString(),
            });
            repository.Setup(x => x.AddDispositionFileSale(It.IsAny<PimsDispositionSale>())).Returns(new PimsDispositionSale()
            {
                DispositionFileId = 1,
                DispositionSaleId = 100,
            });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            // Act
            Action act = () => service.AddDispositionFileSale(new()
            {
                DispositionFileId = 1,
                DispositionSaleId = 0,
            });

            // Assert
            var exception = act.Should().Throw<BusinessRuleViolationException>();
            exception.WithMessage("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        [Fact]
        public void AddDispositionFile_Sale_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                RegionCode = 1,
                PimsDispositionOffers = new List<PimsDispositionOffer>() { },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.ACTIVE.ToString(),
            });

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            repository.Setup(x => x.AddDispositionFileSale(It.IsAny<PimsDispositionSale>())).Returns(new PimsDispositionSale()
            {
                DispositionFileId = 1,
                DispositionSaleId = 100,
            });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            // Act
            var result = service.AddDispositionFileSale(new()
            {
                DispositionFileId = 1,
                DispositionSaleId = 0,
            });

            // Assert
            Assert.NotNull(result);
            repository.Verify(x => x.AddDispositionFileSale(It.IsAny<PimsDispositionSale>()), Times.Once);
        }

        [Fact]
        public void AddDispositionFile_Sale_Fails_Final_SystemAdmin()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.SystemAdmin);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                PimsDispositionOffers = new List<PimsDispositionOffer>() { },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString(),
            });
            repository.Setup(x => x.AddDispositionFileSale(It.IsAny<PimsDispositionSale>())).Returns(new PimsDispositionSale()
            {
                DispositionFileId = 1,
                DispositionSaleId = 100,
            });

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            // Act
            Action act = () => service.AddDispositionFileSale(new()
            {
                DispositionFileId = 1,
                DispositionSaleId = 0,
            });

            // Assert
            act.Should().Throw<BusinessRuleViolationException>();
        }

        [Fact]
        public void UpdateDispositionFile_Sale_Should_Fail_NoPermission()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions();

            // Act
            Action act = () => service.UpdateDispositionFileSale(new()
            {
                DispositionFileId = 1,
                DispositionSaleId = 10,
            });

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void UpdateDispositionFile_Sale_Should_Fail_Final()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditDetails(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                PimsDispositionSales = new List<PimsDispositionSale>() {
                    new PimsDispositionSale()
                    {
                        DispositionFileId = 1,
                        DispositionSaleId = 10
                    }
                },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString()
            });
            repository.Setup(x => x.UpdateDispositionFileSale(It.IsAny<PimsDispositionSale>())).Returns(new PimsDispositionSale()
            {
                DispositionFileId = 1,
                DispositionSaleId = 10,
            });

            // Act
            Action act = () => service.UpdateDispositionFileSale(new()
            {
                DispositionFileId = 1,
                DispositionSaleId = 10,
                SaleFinalAmt = 2000,
            });

            // Assert
            var exception = act.Should().Throw<BusinessRuleViolationException>();
            exception.WithMessage("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
        }

        [Fact]
        public void UpdateDispositionFile_Sale_Success()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(true);

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                RegionCode = 1,
                PimsDispositionSales = new List<PimsDispositionSale>() {
                    new PimsDispositionSale()
                    {
                        DispositionFileId = 1,
                        DispositionSaleId = 10
                    }
                },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.ACTIVE.ToString(),
            });

            var userRepository = this._helper.GetService<Mock<IUserRepository>>();
            userRepository.Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>())).Returns(EntityHelper.CreateUser("Test", regionCode: 1));

            repository.Setup(x => x.UpdateDispositionFileSale(It.IsAny<PimsDispositionSale>())).Returns(new PimsDispositionSale()
            {
                DispositionFileId = 1,
                DispositionSaleId = 10,
            });

            // Act
            var result = service.UpdateDispositionFileSale(new()
            {
                DispositionFileId = 1,
                DispositionSaleId = 10,
                SaleFinalAmt = 2000,
            });

            // Assert
            Assert.NotNull(result);
            repository.Verify(x => x.UpdateDispositionFileSale(It.IsAny<PimsDispositionSale>()), Times.Once);
        }

        [Fact]
        public void UpdateDispositionFile_Sale_Fail_Final_SystemAdmin()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.SystemAdmin);
            var repository = this._helper.GetService<Mock<IDispositionFileRepository>>();

            var statusMock = this._helper.GetService<Mock<IDispositionStatusSolver>>();
            statusMock.Setup(x => x.CanEditOfferSalesValues(It.IsAny<DispositionFileStatusTypes>())).Returns(false);

            repository.Setup(x => x.GetById(1)).Returns(new PimsDispositionFile()
            {
                DispositionFileId = 1,
                PimsDispositionSales = new List<PimsDispositionSale>() {
                    new PimsDispositionSale()
                    {
                        DispositionFileId = 1,
                        DispositionSaleId = 10
                    }
                },
                DispositionFileStatusTypeCode = DispositionFileStatusTypes.COMPLETE.ToString()
            });
            repository.Setup(x => x.UpdateDispositionFileSale(It.IsAny<PimsDispositionSale>())).Returns(new PimsDispositionSale()
            {
                DispositionFileId = 1,
                DispositionSaleId = 10,
            });

            // Act
            Action act = () => service.UpdateDispositionFileSale(new()
            {
                DispositionFileId = 1,
                DispositionSaleId = 10,
                SaleFinalAmt = 2000,
            });

            // Assert
            act.Should().Throw<BusinessRuleViolationException>();
        }

        #endregion
        #region Survey plan matching
        [Fact]
        public void MatchProperties_SurveyPlan_UsesExistingProperty()
        {
            // Arrange
            var service = this.CreateDispositionServiceWithPermissions(Permissions.DispositionEdit, Permissions.PropertyAdd, Permissions.PropertyView);
            var propertyRepository = this._helper.GetService<Mock<IPropertyRepository>>();
            var propertyService = this._helper.GetService<Mock<IPropertyService>>();

            var incoming = new PimsProperty { SurveyPlanNumber = "VIP1209OS", Pid = null, Pin = null };
            var existing = new PimsProperty { Internal_Id = 42, SurveyPlanNumber = "VIP1209OS", IsRetired = false };
            var association = new PimsDispositionFileProperty { Property = incoming };
            var file = EntityHelper.CreateDispositionFile();

            file.PimsDispositionFileProperties = new List<PimsDispositionFileProperty> { association };
            propertyRepository.Setup(x => x.GetWithOnlyPlan("VIP1209OS", false)).Returns(existing);

            // Act
            var match = typeof(DispositionFileService).GetMethod("MatchProperties", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic);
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
