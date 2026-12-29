using System;
using System.Diagnostics.CodeAnalysis;
using System.Threading.Tasks;
using FluentAssertions;
using Moq;
using Pims.Api.Models.CodeTypes;
using Pims.Api.Models.Requests.Document.Upload;
using Pims.Api.Models.Requests.Http;
using Pims.Api.Services;
using Pims.Core.Test;
using Pims.Dal.Entities;
using Pims.Dal.Exceptions;
using Pims.Dal.Repositories;
using Pims.Core.Security;
using Xunit;
using Pims.Core.Exceptions;

namespace Pims.Api.Test.Services
{
    [Trait("category", "unit")]
    [Trait("category", "api")]
    [Trait("group", "form")]
    [ExcludeFromCodeCoverage]
    public class FormDocumentServiceTest
    {
        private readonly TestHelper _helper;

        public FormDocumentServiceTest()
        {
            this._helper = new TestHelper();
        }

        private FormDocumentService CreateFormDocumentServiceWithPermissions(params Permissions[] permissions)
        {
            var user = PrincipalHelper.CreateForPermission(permissions);
            var service = this._helper.Create<FormDocumentService>(user);
            return service;
        }

        #region Tests

        #region Get
        // GetAllFormDocumentTypes
        [Fact]
        public void GetAllFormDocumentTypes_Success()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions(Permissions.FormView);

            var repository = this._helper.GetService<Mock<IFormTypeRepository>>();
            repository.Setup(x => x.GetAllFormTypes());

            // Act
            var result = service.GetAllFormDocumentTypes();

            // Assert
            repository.Verify(x => x.GetAllFormTypes(), Times.Once);
        }

        [Fact]
        public void GetAllFormDocumentTypes_NoPermission()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions();

            var repository = this._helper.GetService<Mock<IFormTypeRepository>>();

            // Act
            Action act = () => service.GetAllFormDocumentTypes();

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            repository.Verify(x => x.GetAllFormTypes(), Times.Never);
        }

        // GetFormDocumentTypes
        [Fact]
        public void GetFormDocumentTypes_Success()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions(Permissions.FormView);
            string testTypeCode = "TEST_CODE";

            var repository = this._helper.GetService<Mock<IFormTypeRepository>>();
            repository.Setup(x => x.GetByFormTypeCode(testTypeCode));

            // Act
            var result = service.GetFormDocumentTypes(testTypeCode);

            // Assert
            repository.Verify(x => x.GetByFormTypeCode(testTypeCode), Times.Once);
        }

        [Fact]
        public void GetFormDocumentTypes_NoPermission()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions();
            string testTypeCode = "TEST_CODE";

            var repository = this._helper.GetService<Mock<IFormTypeRepository>>();

            // Act
            Action act = () => service.GetFormDocumentTypes(testTypeCode);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            repository.Verify(x => x.GetAllFormTypes(), Times.Never);
        }
        #endregion

        #region UploadTemplateDocument

        // UploadFormDocumentTemplateAsync
        [Fact]
        public void UploadFormDocumentTemplateAsync_Success()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions(Permissions.DocumentAdmin);
            string testTypeCode = "TEST_CODE";
            DocumentUploadRequest testUploadRequest = new DocumentUploadRequest();

            var repository = this._helper.GetService<Mock<IFormTypeRepository>>();
            repository.Setup(x => x.GetByFormTypeCode(testTypeCode)).Returns(new PimsFormType());

            var documentService = this._helper.GetService<Mock<IDocumentService>>();
            documentService.Setup(x => x.UploadDocumentAsync(testUploadRequest, true));

            // Act
            var result = service.UploadFormDocumentTemplateAsync(testTypeCode, testUploadRequest);

            // Assert
            documentService.Verify(x => x.UploadDocumentSync(testUploadRequest), Times.Once);
        }

        [Fact]
        public void UploadFormDocumentTemplateAsync_NoPermission()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions();
            string testTypeCode = "TEST_CODE";
            DocumentUploadRequest testUploadRequest = new DocumentUploadRequest();

            var documentService = this._helper.GetService<Mock<IDocumentService>>();
            documentService.Setup(x => x.UploadDocumentAsync(testUploadRequest, true));

            // Act
            Func<Task> act = () => service.UploadFormDocumentTemplateAsync(testTypeCode, testUploadRequest);

            // Assert
            act.Should().ThrowAsync<NotAuthorizedException>();
            documentService.Verify(x => x.UploadDocumentAsync(testUploadRequest, true), Times.Never);
        }

        [Fact]
        public void UploadFormDocumentTemplateAsync_DeleteIfPrevious()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions(Permissions.DocumentAdmin);
            string testTypeCode = "TEST_CODE";
            long testDocumentId = 1;
            PimsDocument testExistingDocument = new();
            DocumentUploadRequest testUploadRequest = new DocumentUploadRequest();

            var formTypeRepositoryMock = this._helper.GetService<Mock<IFormTypeRepository>>();
            formTypeRepositoryMock.Setup(x => x.GetByFormTypeCode(testTypeCode)).Returns(new PimsFormType() { DocumentId = testDocumentId, Document = testExistingDocument });

            var documentServiceMock = this._helper.GetService<Mock<IDocumentService>>();
            documentServiceMock.Setup(x => x.UploadDocumentAsync(testUploadRequest, true));

            var documentRepositoryMock = this._helper.GetService<Mock<IDocumentRepository>>();
            documentRepositoryMock.Setup(x => x.DocumentRelationshipCount(testDocumentId)).Returns(1);
            documentServiceMock.Setup(x => x.DeleteDocumentAsync(testExistingDocument)).ReturnsAsync(new ExternalResponse<string>() { Status = ExternalResponseStatus.Success });

            // Act
            var result = service.UploadFormDocumentTemplateAsync(testTypeCode, testUploadRequest);

            // Assert
            documentRepositoryMock.Verify(x => x.DocumentRelationshipCount(testDocumentId), Times.Once);
            documentServiceMock.Verify(x => x.DeleteDocumentAsync(testExistingDocument), Times.Once);
            documentServiceMock.Verify(x => x.UploadDocumentSync(testUploadRequest), Times.Once);
        }

        [Fact]
        public void UploadFormDocumentTemplateAsync_DeleteIfPrevious_Error()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions(Permissions.DocumentAdmin);
            string testTypeCode = "TEST_CODE";
            long testDocumentId = 1;
            PimsDocument testExistingDocument = new();
            DocumentUploadRequest testUploadRequest = new DocumentUploadRequest();

            var formTypeRepositoryMock = this._helper.GetService<Mock<IFormTypeRepository>>();
            formTypeRepositoryMock.Setup(x => x.GetByFormTypeCode(testTypeCode)).Returns(new PimsFormType() { DocumentId = testDocumentId, Document = testExistingDocument });

            var documentServiceMock = this._helper.GetService<Mock<IDocumentService>>();
            documentServiceMock.Setup(x => x.UploadDocumentAsync(testUploadRequest, true));

            var documentRepositoryMock = this._helper.GetService<Mock<IDocumentRepository>>();
            documentRepositoryMock.Setup(x => x.DocumentRelationshipCount(testDocumentId)).Returns(1);
            documentServiceMock.Setup(x => x.DeleteDocumentAsync(testExistingDocument)).ReturnsAsync(new ExternalResponse<string>() { Status = ExternalResponseStatus.Error });

            // Act
            Func<Task> act = () => service.UploadFormDocumentTemplateAsync(testTypeCode, testUploadRequest);

            // Assert
            act.Should().ThrowAsync<InvalidOperationException>();
            documentRepositoryMock.Verify(x => x.DocumentRelationshipCount(testDocumentId), Times.Once);
            documentServiceMock.Verify(x => x.DeleteDocumentAsync(testExistingDocument), Times.Once);
            documentServiceMock.Verify(x => x.UploadDocumentAsync(testUploadRequest, true), Times.Never);
        }

        #endregion

        #region DeleteTemplate
        [Fact]
        public void DeleteFormDocumentTemplateAsync_Success()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions(Permissions.DocumentAdmin);
            string testTypeCode = "TEST_CODE";
            long testDocumentId = 1;
            PimsDocument testDocument = new PimsDocument();
            PimsFormType testFormType = new PimsFormType() { DocumentId = testDocumentId, Document = testDocument, FormTypeCode = testTypeCode };
            DocumentUploadRequest testUploadRequest = new DocumentUploadRequest();

            var documentServiceMock = this._helper.GetService<Mock<IDocumentService>>();
            documentServiceMock.Setup(x => x.UploadDocumentAsync(testUploadRequest, true));

            var documentRepositoryMock = this._helper.GetService<Mock<IDocumentRepository>>();
            documentRepositoryMock.Setup(x => x.DocumentRelationshipCount(testDocumentId)).Returns(1);

            // Act
            var result = service.DeleteFormDocumentTemplateAsync(testFormType);

            // Assert
            documentServiceMock.Verify(x => x.DeleteDocumentAsync(testDocument), Times.Once);
        }

        [Fact]
        public void DeleteFormDocumentTemplateAsync_NoDocumentRemoval_Success()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions(Permissions.DocumentAdmin);
            string testTypeCode = "TEST_CODE";
            long testDocumentId = 1;
            PimsDocument testDocument = new PimsDocument();
            PimsFormType testFormType = new PimsFormType() { DocumentId = testDocumentId, FormTypeCode = testTypeCode, Document = testDocument };

            var formTypeRepositoryMock = this._helper.GetService<Mock<IFormTypeRepository>>();
            formTypeRepositoryMock.Setup(x => x.SetFormTypeDocument(testFormType)).Returns(testFormType);
            formTypeRepositoryMock.Setup(x => x.CommitTransaction());

            var documentRepositoryMock = this._helper.GetService<Mock<IDocumentRepository>>();
            documentRepositoryMock.Setup(x => x.DocumentRelationshipCount(testDocumentId)).Returns(5);

            // Act
            var result = service.DeleteFormDocumentTemplateAsync(testFormType);

            // Assert
            formTypeRepositoryMock.Verify(x => x.SetFormTypeDocument(testFormType), Times.Once);
            formTypeRepositoryMock.Verify(x => x.CommitTransaction(), Times.Once);
        }

        [Fact]
        public void DeleteFormDocumentTemplateAsync_NoPermission()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions();
            long testDocumentId = 1;
            PimsFormType testFormType = new PimsFormType() { DocumentId = testDocumentId };

            var documentRepositoryMock = this._helper.GetService<Mock<IDocumentRepository>>();

            // Act
            Func<Task> act = () => service.DeleteFormDocumentTemplateAsync(testFormType);

            // Assert
            act.Should().ThrowAsync<NotAuthorizedException>();
            documentRepositoryMock.Verify(x => x.DocumentRelationshipCount(testDocumentId), Times.Never);
        }
        #endregion

        #region Add

        [Fact]
        public void AddFormFile_Success()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions(Permissions.FormAdd);

            var acquisitionFile = new PimsAcquisitionFile() { AcquisitionFileId = 1, RegionCode = 1 };

            var acquisitionRepository = this._helper.GetService<Mock<IAcquisitionFileRepository>>();
            acquisitionRepository.Setup(x => x.GetById(1)).Returns(acquisitionFile);

            var repository = this._helper.GetService<Mock<IAcquisitionFileFormRepository>>();
            repository.Setup(x => x.Add(It.IsAny<PimsAcquisitionFileForm>()));

            SetupAuthorizedAcquisitionUser(acquisitionFile.RegionCode);

            // Act
            var result = service.AddAcquisitionForm(new PimsFormType() { Id = "H120" }, 1);

            // Assert
            repository.Verify(x => x.Add(It.IsAny<PimsAcquisitionFileForm>()), Times.Once);
        }

        [Fact]
        public void AddFormFile_NoPermission()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions();

            var repository = this._helper.GetService<Mock<IAcquisitionFileFormRepository>>();

            // Act
            Action act = () => service.AddAcquisitionForm(new PimsFormType() { Id = "H120" }, 1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            repository.Verify(x => x.Add(It.IsAny<PimsAcquisitionFileForm>()), Times.Never);
        }

        [Fact]
        #endregion

        #region GetFormFile
        public void GetFormFile_Success()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions(Permissions.FormView);

            var repository = this._helper.GetService<Mock<IAcquisitionFileFormRepository>>();
            repository.Setup(x => x.GetByAcquisitionFileFormId(It.IsAny<long>()));

            // Act
            var result = service.GetAcquisitionForm(1);

            // Assert
            repository.Verify(x => x.GetByAcquisitionFileFormId(It.IsAny<long>()), Times.Once);
        }

        [Fact]
        public void GetFormFile_NoPermission()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions();

            var repository = this._helper.GetService<Mock<IAcquisitionFileFormRepository>>();

            // Act
            Action act = () => service.GetAcquisitionForm(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            repository.Verify(x => x.GetByAcquisitionFileFormId(It.IsAny<long>()), Times.Never);
        }
        #endregion

        #region GetFormFiles
        [Fact]
        public void GetFormFiles_Success()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions(Permissions.FormView);

            var repository = this._helper.GetService<Mock<IAcquisitionFileFormRepository>>();
            repository.Setup(x => x.GetAllByAcquisitionFileId(It.IsAny<long>()));

            // Act
            var result = service.GetAcquisitionForms(1);

            // Assert
            repository.Verify(x => x.GetAllByAcquisitionFileId(It.IsAny<long>()), Times.Once);
        }

        [Fact]
        public void GetFormFiles_NoPermission()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions();

            var repository = this._helper.GetService<Mock<IAcquisitionFileFormRepository>>();

            // Act
            Action act = () => service.GetAcquisitionForms(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            repository.Verify(x => x.GetAllByAcquisitionFileId(It.IsAny<long>()), Times.Never);
        }
        #endregion

        #region DeleteFormFile
        [Fact]
        public void DeleteFormFile_Success()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions(Permissions.FormDelete);

            var acquisitionFile = new PimsAcquisitionFile() { AcquisitionFileId = 1, RegionCode = 1 };

            var acquisitionRepository = this._helper.GetService<Mock<IAcquisitionFileRepository>>();
            acquisitionRepository.Setup(x => x.GetById(1)).Returns(acquisitionFile);

            var acquisitionFileForm = new PimsAcquisitionFileForm() { AcquisitionFileFormId = 1, AcquisitionFileId = 1 };

            var repository = this._helper.GetService<Mock<IAcquisitionFileFormRepository>>();
            repository.Setup(x => x.GetByAcquisitionFileFormId(1)).Returns(acquisitionFileForm);
            repository.Setup(x => x.TryDelete(It.IsAny<long>()));

            SetupAuthorizedAcquisitionUser(acquisitionFile.RegionCode);

            // Act
            var result = service.DeleteAcquisitionFileForm(1);

            // Assert
            repository.Verify(x => x.TryDelete(It.IsAny<long>()), Times.Once);
        }

        [Fact]
        public void DeleteFormFile_NoPermission()
        {
            // Arrange
            var service = this.CreateFormDocumentServiceWithPermissions();

            var repository = this._helper.GetService<Mock<IAcquisitionFileFormRepository>>();

            // Act
            Action act = () => service.DeleteAcquisitionFileForm(1);

            // Assert
            act.Should().Throw<NotAuthorizedException>();
            repository.Verify(x => x.TryDelete(It.IsAny<long>()), Times.Never);
        }
        #endregion
        #endregion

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
    }
}
