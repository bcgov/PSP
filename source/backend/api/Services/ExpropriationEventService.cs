using System.Collections.Generic;
using System.Security.Claims;
using Microsoft.Extensions.Logging;
using Pims.Core.Extensions;
using Pims.Core.Api.Exceptions;
using Pims.Api.Helpers.Extensions;
using Pims.Core.Security;
using Pims.Dal.Entities;
using Pims.Dal.Repositories;

namespace Pims.Api.Services
{
    public class ExpropriationEventService : IExpropriationEventService
    {
        private readonly IExpropriationEventRepository _expropriationEventRepository;
        private readonly IAcquisitionFileRepository _acqFileRepository;
        private readonly IUserRepository _userRepository;
        private readonly IProjectRepository _projectRepository;
        private readonly ILookupRepository _lookupRepository;
        private readonly ClaimsPrincipal _user;
        private readonly ILogger _logger;

        /// <summary>
        /// Creates a new instance of a ExpropriationEventService class, initializes it with the specified arguments.
        /// </summary>
        /// <param name="user"></param>
        /// <param name="logger"></param>
        /// <param name="expropriationEventRepository"></param>
        public ExpropriationEventService(ClaimsPrincipal user, ILogger<ExpropriationEventService> logger, IExpropriationEventRepository expropriationEventRepository, IAcquisitionFileRepository acqFileRepository, IUserRepository userRepository, IProjectRepository projectRepository, ILookupRepository lookupRepository)
        {
            _user = user;
            _logger = logger;
            _expropriationEventRepository = expropriationEventRepository;
            _acqFileRepository = acqFileRepository;
            _userRepository = userRepository;
            _projectRepository = projectRepository;
            _lookupRepository = lookupRepository;
        }

        public IEnumerable<PimsExpropOwnerHistory> GetExpropriationEvents(long acquisitionFileId)
        {
            _logger.LogInformation("Getting acquisition file expropriation events with AcquisitionFile Id: {Id}", acquisitionFileId);
            _user.ThrowIfNotAuthorized(Permissions.AcquisitionFileView);

            return _expropriationEventRepository.GetExpropriationEventsByAcquisitionFile(acquisitionFileId);
        }

        public PimsExpropOwnerHistory GetExpropriationEventById(long expropriationHistoryId)
        {
            _logger.LogInformation("Getting expropriation event with Id: {Id}", expropriationHistoryId);
            _user.ThrowIfNotAuthorized(Permissions.AcquisitionFileView);

            return _expropriationEventRepository.GetExpropriationEventById(expropriationHistoryId);
        }

        public PimsExpropOwnerHistory AddExpropriationEvent(long acquisitionFileId, PimsExpropOwnerHistory expropriationEvent)
        {
            _logger.LogInformation("Adding expropriation event with AcquisitionFile Id: {Id}", acquisitionFileId);
            _user.ThrowIfNotAuthorized(Permissions.AcquisitionFileEdit);

            var currentAcquisitionFile = _acqFileRepository.GetById(acquisitionFileId);
            currentAcquisitionFile.ThrowIfCannotEditAcquisitionFile(_user, _userRepository, _projectRepository, _lookupRepository);

            // Add expropriation event to the event history
            var addedEvent = _expropriationEventRepository.AddExpropriationEvent(expropriationEvent);
            _expropriationEventRepository.CommitTransaction();

            return addedEvent;
        }

        public PimsExpropOwnerHistory UpdateExpropriationEvent(long acquisitionFileId, PimsExpropOwnerHistory expropriationEvent)
        {
            _logger.LogInformation("Updating expropriation event with AcquisitionFile Id: {Id}", acquisitionFileId);
            _user.ThrowIfNotAuthorized(Permissions.AcquisitionFileEdit);

            var currentAcquisitionFile = _acqFileRepository.GetById(acquisitionFileId);
            currentAcquisitionFile.ThrowIfCannotEditAcquisitionFile(_user, _userRepository, _projectRepository, _lookupRepository);

            // The event being updated must already belong to the authorized file
            var currentEvent = _expropriationEventRepository.GetExpropriationEventById(expropriationEvent.ExpropOwnerHistoryId);
            if (currentEvent.AcquisitionFileId != acquisitionFileId)
            {
                throw new BadRequestException("The expropriation event does not belong to this acquisition file.");
            }

            // Update the expropriation event
            var updatedEvent = _expropriationEventRepository.UpdateExpropriationEvent(expropriationEvent);
            _expropriationEventRepository.CommitTransaction();

            return updatedEvent;
        }

        public bool DeleteExpropriationEvent(long acquisitionFileId, long expropriationEventId)
        {
            _logger.LogInformation("Deleting expropriation event with ExpropriationHistoryId: {Id}", expropriationEventId);
            _user.ThrowIfNotAuthorized(Permissions.AcquisitionFileEdit);

            var currentAcquisitionFile = _acqFileRepository.GetById(acquisitionFileId);
            currentAcquisitionFile.ThrowIfCannotEditAcquisitionFile(_user, _userRepository, _projectRepository, _lookupRepository);

            // Delete the expropriation event
            var deleteResult = _expropriationEventRepository.TryDeleteExpropriationEvent(acquisitionFileId, expropriationEventId);
            _expropriationEventRepository.CommitTransaction();

            return deleteResult;
        }
    }
}
