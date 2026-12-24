using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using MapsterMapper;
using Microsoft.Extensions.Logging;
using Pims.Api.Helpers.Extensions;
using Pims.Api.Models.CodeTypes;
using Pims.Api.Models.Concepts.Document;
using Pims.Api.Models.Requests.Document.Upload;
using Pims.Api.Models.Requests.Http;
using Pims.Core.Api.Services;
using Pims.Core.Extensions;
using Pims.Core.Security;
using Pims.Dal.Entities;
using Pims.Dal.Repositories;

namespace Pims.Api.Services
{
    public class FormDocumentService : BaseService, IFormDocumentService
    {
        private readonly ClaimsPrincipal _user;
        private readonly ILogger _logger;
        private readonly IMapper _mapper;
        private readonly IFormTypeRepository _formTypeRepository;
        private readonly IDocumentService _documentService;
        private readonly IDocumentRepository _documentRepository;
        private readonly IAcquisitionFileFormRepository _acquisitionFileFormRepository;
        private readonly IAcquisitionFileRepository _acquisitionFileRepository;

        private readonly IUserRepository _userRepository;
        private readonly IProjectRepository _projectRepository;
        private readonly ILookupRepository _lookupRepository;

        public FormDocumentService(
            ClaimsPrincipal user,
            ILogger<FormDocumentService> logger,
            IMapper mapper,
            IFormTypeRepository formTypeRepository,
            IDocumentService documentService,
            IDocumentRepository documentRepository,
            IAcquisitionFileFormRepository acquisitionFileFormRepository,
            IAcquisitionFileRepository acquisitionFileRepository,
            IUserRepository userRepository,
            IProjectRepository projectRepository,
            ILookupRepository lookupRepository)
            : base(user, logger)
        {
            _user = user;
            _logger = logger;
            _mapper = mapper;
            _formTypeRepository = formTypeRepository;
            _documentService = documentService;
            _documentRepository = documentRepository;
            _acquisitionFileFormRepository = acquisitionFileFormRepository;
            _acquisitionFileRepository = acquisitionFileRepository;
            _userRepository = userRepository;
            _projectRepository = projectRepository;
            _lookupRepository = lookupRepository;
        }

        public IList<PimsFormType> GetAllFormDocumentTypes()
        {
            _logger.LogInformation("Getting all form document types");
            this.User.ThrowIfNotAuthorized(Permissions.FormView);

            var formTemplates = _formTypeRepository.GetAllFormTypes();
            return formTemplates;
        }

        public IList<PimsFormType> GetFormDocumentTypes(string formTypeCode)
        {
            this.Logger.LogInformation("Getting document types for code {formTypeCode}", formTypeCode);
            this.User.ThrowIfNotAuthorized(Permissions.FormView);

            return new List<PimsFormType>() { _formTypeRepository.GetByFormTypeCode(formTypeCode) };
        }

        public async Task<DocumentUploadRelationshipResponse> UploadFormDocumentTemplateAsync(string formTypeCode, DocumentUploadRequest uploadRequest)
        {
            this.Logger.LogInformation("Uploading template for document form type");
            this.User.ThrowIfNotAuthorized(Permissions.DocumentAdmin);

            var currentFormType = _formTypeRepository.GetByFormTypeCode(formTypeCode);
            if (currentFormType.DocumentId != null)
            {
                var result = await DeleteFormDocumentTemplateAsync(currentFormType);
                if (result.Status != ExternalResponseStatus.Success)
                {
                    throw new InvalidOperationException("Could not remove existing template");
                }
                else
                {
                    // Retrieve the form type again to get the latest after deletion.
                    currentFormType = _formTypeRepository.GetByFormTypeCode(formTypeCode);
                }
            }

            DocumentUploadResponse uploadResult = await _documentService.UploadDocumentSync(uploadRequest);

            DocumentUploadRelationshipResponse relationshipResponse = new DocumentUploadRelationshipResponse()
            {
                UploadResponse = uploadResult,
            };

            if (uploadResult.DocumentExternalResponse.Status == ExternalResponseStatus.Success)
            {
                currentFormType.DocumentId = uploadResult.Document.Id;
                var updatedFormType = _formTypeRepository.SetFormTypeDocument(currentFormType);
                _formTypeRepository.CommitTransaction();

                relationshipResponse.DocumentRelationship = _mapper.Map<DocumentRelationshipModel>(updatedFormType);
            }

            return relationshipResponse;
        }

        public async Task<ExternalResponse<string>> DeleteFormDocumentTemplateAsync(PimsFormType formType)
        {
            this.Logger.LogInformation("Deleting form document template");
            this.User.ThrowIfNotAuthorized(Permissions.DocumentAdmin);

            long? documentId = formType.DocumentId;
            if (documentId != null)
            {
                int currentCount = _documentRepository.DocumentRelationshipCount((long)documentId);
                if (currentCount == 1)
                {
                    return await _documentService.DeleteDocumentAsync(formType.Document);
                }
                else
                {
                    formType.DocumentId = null;
                    _formTypeRepository.SetFormTypeDocument(formType);
                    _formTypeRepository.CommitTransaction();
                    return new ExternalResponse<string>() { Status = ExternalResponseStatus.NotExecuted };
                }
            }
            else
            {
                return new ExternalResponse<string>() { Status = ExternalResponseStatus.NotExecuted };
            }
        }

        public PimsAcquisitionFileForm AddAcquisitionForm(PimsFormType formType, long acquisitionFileId)
        {
            _logger.LogInformation("Adding acquisition form ...");
            this.User.ThrowIfNotAuthorized(Permissions.FormAdd);
            ThrowIfCannotEditAcquisitionFile(acquisitionFileId);

            var createdFileForm = _acquisitionFileFormRepository.Add(new PimsAcquisitionFileForm() { AcquisitionFileId = acquisitionFileId, FormTypeCode = formType.FormTypeCode });
            _acquisitionFileFormRepository.CommitTransaction();
            return createdFileForm;
        }

        public IEnumerable<PimsAcquisitionFileForm> GetAcquisitionForms(long acquisitionFileId)
        {
            _logger.LogInformation("Getting acquisition forms by acquisition file id {acquisitionFileId}", acquisitionFileId);
            this.User.ThrowIfNotAuthorized(Permissions.FormView, Permissions.AcquisitionFileView);

            var fileForms = _acquisitionFileFormRepository.GetAllByAcquisitionFileId(acquisitionFileId);
            return fileForms;
        }

        public PimsAcquisitionFileForm GetAcquisitionForm(long fileFormId)
        {
            _logger.LogInformation("Getting acquisition form by form file id {fileFormId}", fileFormId);
            this.User.ThrowIfNotAuthorized(Permissions.FormView, Permissions.AcquisitionFileView);
            var acquisitionFileForm = _acquisitionFileFormRepository.GetByAcquisitionFileFormId(fileFormId);
            ThrowIfCannotEditAcquisitionFile(acquisitionFileForm.AcquisitionFileId);

            var fileForm = _acquisitionFileFormRepository.GetByAcquisitionFileFormId(fileFormId);
            return fileForm;
        }

        public bool DeleteAcquisitionFileForm(long fileFormId)
        {
            _logger.LogInformation("Deleting acquisition file form id {fileFormId}", fileFormId);
            this.User.ThrowIfNotAuthorized(Permissions.FormDelete, Permissions.AcquisitionFileEdit);

            var fileFormToDelete = _acquisitionFileFormRepository.TryDelete(fileFormId);
            _acquisitionFileFormRepository.CommitTransaction();
            return fileFormToDelete;
        }

        private void ThrowIfCannotEditAcquisitionFile(long acquisitionFileId)
        {
            var acquisitionFile = _acquisitionFileRepository.GetById(acquisitionFileId);
            acquisitionFile.ThrowIfCannotEditAcquisitionFile(User, _userRepository, _projectRepository, _lookupRepository);
        }
    }
}
