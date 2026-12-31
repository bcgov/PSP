using System;
using System.Diagnostics.CodeAnalysis;
using FluentAssertions;
using Pims.Api.Services;
using Pims.Core.Test;
using Pims.Dal.Exceptions;
using Pims.Core.Security;
using Xunit;
using Pims.Core.Exceptions;
using Moq;
using Pims.Dal.Entities;
using Pims.Dal.Repositories;
using Pims.Api.Models.CodeTypes;

namespace Pims.Api.Test.Services
{
    [Trait("category", "unit")]
    [Trait("category", "api")]
    [Trait("area", "expropriation-payments")]
    [ExcludeFromCodeCoverage]
    public class ExpropriationPaymentServiceTest
    {
        private readonly TestHelper _helper;

        public ExpropriationPaymentServiceTest()
        {
            this._helper = new TestHelper();
        }

        [Fact]
        public void GetById_NoPermission()
        {
            var service = this.CreateServiceWithPermissions();

            // Act
            Action act = () => service.GetById(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
        }

        [Fact]
        public void Update_OutOfRegionUser_NotAuthorized()
        {
            // Arrange
            var service = this.CreateServiceWithPermissions(
                Permissions.AcquisitionFileEdit);

            var acquisitionFile = new PimsAcquisitionFile()
            {
                AcquisitionFileId = 1,
                RegionCode = 1,
                AcquisitionFileStatusTypeCode = AcquisitionStatusTypes.ACTIVE.ToString(),
                ProjectId = 1,
                Project = new PimsProject()
            };

            var payment = new PimsExpropriationPayment()
            {
                ExpropriationPaymentId = 1,
                AcquisitionFileId = 1
            };

            var acqFileRepository = this._helper
                .GetService<Mock<IAcquisitionFileRepository>>();

            acqFileRepository
                .Setup(x => x.GetById(It.IsAny<long>()))
                .Returns(acquisitionFile);

            var paymentRepository = this._helper
                .GetService<Mock<IExpropriationPaymentRepository>>();

            paymentRepository
                .Setup(x => x.GetById(It.IsAny<long>()))
                .Returns(payment);

            SetupAuthorizedAcquisitionUser(2);

            // Act
            Action act = () => service.Update(payment);

            // Assert
            act.Should().Throw<NotAuthorizedException>();

            paymentRepository.Verify(
                x => x.Update(It.IsAny<PimsExpropriationPayment>()),
                Times.Never);

            paymentRepository.Verify(
                x => x.CommitTransaction(), Times.Never);
        }

        [Fact]
        public void Delete_OutOfRegionUser_NotAuthorized()
        {
            // Arrange
            var service = this.CreateServiceWithPermissions(
                Permissions.AcquisitionFileEdit);

            var acquisitionFile = new PimsAcquisitionFile()
            {
                AcquisitionFileId = 1,
                RegionCode = 1,
                AcquisitionFileStatusTypeCode = AcquisitionStatusTypes.ACTIVE.ToString(),
                ProjectId = 1,
                Project = new PimsProject()
            };

            var payment = new PimsExpropriationPayment()
            {
                ExpropriationPaymentId = 1,
                AcquisitionFileId = 1
            };

            var acqFileRepository = this._helper
                .GetService<Mock<IAcquisitionFileRepository>>();

            acqFileRepository
                .Setup(x => x.GetById(It.IsAny<long>()))
                .Returns(acquisitionFile);

            var paymentRepository = this._helper
                .GetService<Mock<IExpropriationPaymentRepository>>();

            paymentRepository
                .Setup(x => x.GetById(It.IsAny<long>()))
                .Returns(payment);

            SetupAuthorizedAcquisitionUser(2);

            // Act
            Action act = () => service.Delete(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();

            paymentRepository.Verify(
                x => x.TryDelete(It.IsAny<long>()), Times.Never);

            paymentRepository.Verify(
                x => x.CommitTransaction(), Times.Never);
        }

        private void SetupAuthorizedAcquisitionUser(short regionCode = 1)
        {
            var userRepository = this._helper
                .GetService<Mock<IUserRepository>>();

            userRepository
                .Setup(x => x.GetUserInfoByKeycloakUserId(It.IsAny<Guid>()))
                .Returns(EntityHelper.CreateUser(
                    "Test",
                    regionCode: regionCode));
        }

        private ExpropriationPaymentService CreateServiceWithPermissions(params Permissions[] permissions)
        {
            var user = PrincipalHelper.CreateForPermission(permissions);
            this._helper.CreatePimsContext(user, true);
            return this._helper.Create<ExpropriationPaymentService>(user);
        }
    }
}
