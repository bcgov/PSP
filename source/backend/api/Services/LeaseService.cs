using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Logging;
using Pims.Api.Helpers.Extensions;
using Pims.Api.Models.CodeTypes;
using Pims.Core.Api.Exceptions;
using Pims.Core.Api.Services;
using Pims.Core.Exceptions;
using Pims.Core.Extensions;
using Pims.Core.Security;
using Pims.Dal.Entities;
using Pims.Dal.Entities.Extensions;
using Pims.Dal.Entities.Models;
using Pims.Dal.Exceptions;
using Pims.Dal.Repositories;

namespace Pims.Api.Services
{
    public class LeaseService : BaseService, ILeaseService
    {
        private readonly ClaimsPrincipal _user;
        private readonly ILogger _logger;
        private readonly ILeaseRepository _leaseRepository;
        private readonly IPropertyRepository _propertyRepository;
        private readonly IPropertyLeaseRepository _propertyLeaseRepository;
        private readonly INoteRelationshipRepository<PimsLeaseNote> _entityNoteRepository;
        private readonly ILeaseStakeholderRepository _stakeholderRepository;
        private readonly ICompensationRequisitionRepository _compensationRequisitionRepository;
        private readonly ILeaseRenewalRepository _renewalRepository;
        private readonly IConsultationRepository _consultationRepository;
        private readonly IUserRepository _userRepository;
        private readonly IPropertyService _propertyService;
        private readonly ILookupRepository _lookupRepository;
        private readonly ICompReqFinancialService _compReqFinancialService;
        private readonly IPropertyOperationService _propertyOperationService;
        private readonly ILeaseStatusSolver _leaseStatusSolver;
        private readonly IFilePropertyLocationUpdateSolver _propertyLocationSolver;
        private readonly IProjectRepository _projectRepository;

        public LeaseService(
            ClaimsPrincipal user,
            ILogger<LeaseService> logger,
            ILeaseRepository leaseRepository,
            IPropertyRepository propertyRepository,
            IPropertyLeaseRepository propertyLeaseRepository,
            INoteRelationshipRepository<PimsLeaseNote> entityNoteRepository,
            ILeaseStakeholderRepository stakeholderRepository,
            ICompensationRequisitionRepository compensationRequisitionRepository,
            ILeaseRenewalRepository renewalRepository,
            IConsultationRepository consultationRepository,
            IUserRepository userRepository,
            IPropertyService propertyService,
            ILookupRepository lookupRepository,
            ICompReqFinancialService compReqFinancialService,
            IPropertyOperationService propertyOperationService,
            ILeaseStatusSolver leaseStatusSolver,
            IFilePropertyLocationUpdateSolver propertyLocationSolver,
            IProjectRepository projectRepository)
            : base(user, logger)
        {
            _logger = logger;
            _user = user;
            _leaseRepository = leaseRepository;
            _propertyRepository = propertyRepository;
            _propertyLeaseRepository = propertyLeaseRepository;
            _entityNoteRepository = entityNoteRepository;
            _stakeholderRepository = stakeholderRepository;
            _compensationRequisitionRepository = compensationRequisitionRepository;
            _renewalRepository = renewalRepository;
            _consultationRepository = consultationRepository;
            _userRepository = userRepository;
            _propertyService = propertyService;
            _lookupRepository = lookupRepository;
            _compReqFinancialService = compReqFinancialService;
            _propertyOperationService = propertyOperationService;
            _leaseStatusSolver = leaseStatusSolver;
            _propertyLocationSolver = propertyLocationSolver;
            _projectRepository = projectRepository;
        }

        public PimsLease GetById(long leaseId)
        {
            _logger.LogInformation("Getting lease {leaseId}", leaseId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);
            _user.ThrowInvalidAccessToLeaseFile(_userRepository, _leaseRepository, _projectRepository, leaseId);

            var lease = _leaseRepository.Get(leaseId);
            return lease;
        }

        public PimsProject GetProjectByLeaseId(long leaseId)
        {
            _logger.LogInformation("Getting project for lease {leaseId}", leaseId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);
            _user.ThrowInvalidAccessToLeaseFile(_userRepository, _leaseRepository, _projectRepository, leaseId);

            var lease = GetById(leaseId);
            var project = lease.ProjectId.HasValue
                ? _projectRepository.TryGet(lease.ProjectId.Value)
                : null;

            return project;
        }

        public IEnumerable<PimsLease> GetAllByIds(IEnumerable<long> leaseIds)
        {
            _logger.LogInformation("Getting all leases with ids {leaseIds}", leaseIds);
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);
            var pimsUser = _userRepository.GetUserInfoByKeycloakUserId(_user.GetUserKey());
            var userContext = UserContextModel.FromPimsUser(pimsUser);

            var leases = _leaseRepository.GetAllByIds(leaseIds, userContext).ToList();

            // Ensure we return property information with lat/long coordinates for any properties associated to the returned leases.
            foreach (var lease in leases)
            {
                var propertyLeases = lease.PimsPropertyLeases ?? new List<PimsPropertyLease>();
                lease.PimsPropertyLeases = _propertyService.TransformAllPropertiesToLatLong(propertyLeases.ToList());
            }

            return leases;
        }

        public LastUpdatedByModel GetLastUpdateInformation(long leaseId)
        {
            _logger.LogInformation("Retrieving last updated-by information...");
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);

            return _leaseRepository.GetLastUpdateBy(leaseId);
        }

        /// <summary>
        /// Get a paged list of leases that satisfy the filter parameters.
        /// The 'filter' will control the 'page' and 'quantity'.
        /// </summary>
        /// <param name="filter">The filter to apply to the lease search.</param>
        /// <param name="all">True to return all leases, false to return only the current page.</param>
        /// <returns></returns>
        public Paged<PimsLease> GetPage(LeaseFilter filter, bool? all = false)
        {
            _logger.LogInformation("Getting lease page {filter}", filter);
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);

            filter.Page = all.HasValue && all.Value ? 1 : filter.Page;
            filter.Quantity = all.HasValue && all.Value ? _leaseRepository.Count() : filter.Quantity;

            var pimsUser = _userRepository.GetUserInfoByKeycloakUserId(_user.GetUserKey());
            var userContext = UserContextModel.FromPimsUser(pimsUser);

            return _leaseRepository.GetPage(filter, userContext);
        }

        public IEnumerable<PimsInsurance> GetInsuranceByLeaseId(long leaseId)
        {
            _logger.LogInformation("Getting insurance on lease {leaseId}", leaseId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);
            _user.ThrowInvalidAccessToLeaseFile(_userRepository, _leaseRepository, _projectRepository, leaseId);

            return _leaseRepository.GetLeaseInsurances(leaseId);
        }

        public IEnumerable<PimsInsurance> UpdateInsuranceByLeaseId(long leaseId, IEnumerable<PimsInsurance> pimsInsurances)
        {
            _logger.LogInformation("Updating insurance on lease {leaseId}", leaseId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseEdit);

            var currentLease = _leaseRepository.GetNoTracking(leaseId) ?? throw new InvalidDataException("Invalid lease");
            currentLease.ThrowIfCannotEditLeaseFile(_user, _userRepository, _projectRepository, _lookupRepository);

            var currentLeaseStatus = _leaseStatusSolver.GetCurrentLeaseStatus(currentLease?.LeaseStatusTypeCode);
            if (!_leaseStatusSolver.CanEditInsurance(currentLeaseStatus))
            {
                throw new BusinessRuleViolationException("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
            }

            var updatedInsurances = _leaseRepository.UpdateLeaseInsurances(leaseId, pimsInsurances);

            return updatedInsurances;
        }

        public IEnumerable<PimsLeaseStakeholder> GetStakeholdersByLeaseId(long leaseId)
        {
            _logger.LogInformation("Getting stakeholders on lease {leaseId}", leaseId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);
            _user.ThrowInvalidAccessToLeaseFile(_userRepository, _leaseRepository, _projectRepository, leaseId);

            return _stakeholderRepository.GetByLeaseId(leaseId);
        }

        public IEnumerable<PimsLeaseStakeholder> UpdateStakeholdersByLeaseId(long leaseId, IEnumerable<PimsLeaseStakeholder> pimsLeaseStakeholders)
        {
            _logger.LogInformation("Updating stakeholders on lease {leaseId}", leaseId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseEdit);

            var currentLease = _leaseRepository.GetNoTracking(leaseId) ?? throw new InvalidDataException("Invalid lease");
            var currentLeaseStatus = _leaseStatusSolver.GetCurrentLeaseStatus(currentLease?.LeaseStatusTypeCode);
            if (!_leaseStatusSolver.CanEditStakeholders(currentLeaseStatus))
            {
                throw new BusinessRuleViolationException("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
            }

            currentLease.ThrowIfCannotEditLeaseFile(_user, _userRepository, _projectRepository, _lookupRepository);
            ValidateStakeholdersDependency(leaseId, pimsLeaseStakeholders);
            _stakeholderRepository.Update(leaseId, pimsLeaseStakeholders);
            _stakeholderRepository.CommitTransaction();

            return _stakeholderRepository.GetByLeaseId(leaseId);
        }

        public PimsLease Add(PimsLease lease, IEnumerable<UserOverrideCode> userOverrides)
        {
            _logger.LogInformation("Adding lease");
            _user.ThrowIfNotAuthorized(Permissions.LeaseAdd);

            // Restrict Contractor lease access to lease team/project team
            lease.ThrowInvalidRegion(_user, _userRepository);
            lease.ThrowMissingContractorInTeam(_user, _userRepository, _projectRepository);

            ValidateActiveLeaseAgreementDates(lease);

            var leaseWithProperties = AssociatePropertyLeases(lease, userOverrides);

            lease.PimsLeaseChecklistItems = GetActiveChecklistItemsForLease();

            // Update marker locations in the context of this file
            foreach (var incomingLeaseProperty in leaseWithProperties.PimsPropertyLeases)
            {
                _propertyService.PopulateNewFileProperty(incomingLeaseProperty);
            }

            return _leaseRepository.Add(leaseWithProperties);
        }

        public IEnumerable<PimsPropertyLease> GetPropertiesByLeaseId(long leaseId)
        {
            _logger.LogInformation("Getting properties on lease {leaseId}", leaseId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);
            _user.ThrowIfNotAuthorized(Permissions.PropertyView);
            _user.ThrowInvalidAccessToLeaseFile(_userRepository, _leaseRepository, _projectRepository, leaseId);

            var propertyLeases = _propertyLeaseRepository.GetAllByLeaseId(leaseId);
            return _propertyService.TransformAllPropertiesToLatLong(propertyLeases.ToList());
        }

        public PimsLease Update(PimsLease lease, IEnumerable<UserOverrideCode> userOverrides)
        {
            _logger.LogInformation("Updating lease {leaseId}", lease.LeaseId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseEdit);

            var currentLease = _leaseRepository.GetNoTracking(lease.LeaseId) ?? throw new InvalidDataException("Invalid lease");
            var currentLeaseStatus = _leaseStatusSolver.GetCurrentLeaseStatus(currentLease.LeaseStatusTypeCode);
            if (!_leaseStatusSolver.CanEditDetails(currentLeaseStatus) && !_user.HasPermission(Permissions.SystemAdmin))
            {
                throw new BusinessRuleViolationException("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
            }

            // Need to check that the user is able to access the current lease as well as has the region for the updated lease.
            currentLease.ThrowIfCannotEditLeaseFile(_user, _userRepository, _projectRepository, _lookupRepository);
            lease.ThrowInvalidRegion(_user, _userRepository);
            lease.ThrowContractorRemovedFromTeam(_user, _userRepository, _projectRepository);

            if (lease.LeasePayRvblTypeCode != currentLease.LeasePayRvblTypeCode)
            {
                ValidateLeaseAccountTypeChange(currentLease, lease);
            }

            if (currentLease.LeaseStatusTypeCode != lease.LeaseStatusTypeCode)
            {
                PimsLeaseNote newLeaseNote = GeneratePimsLeaseNote(currentLease, lease);

                _entityNoteRepository.AddNoteRelationship(newLeaseNote);
            }

            ValidateRenewalDates(lease, currentLease, userOverrides);
            ValidateNewTotalAllowableCompensation(lease.LeaseId, lease.TotalAllowableCompensation);

            _leaseRepository.Update(lease, false);
            _leaseRepository.UpdateLeaseRenewals(lease.Internal_Id, lease.ConcurrencyControlNumber, lease.PimsLeaseRenewals);
            _leaseRepository.CommitTransaction();

            return _leaseRepository.GetNoTracking(lease.LeaseId);
        }

        public PimsLease UpdateProperties(PimsLease lease, IEnumerable<UserOverrideCode> userOverrides)
        {
            _logger.LogInformation("Updating lease properties with lease id {id}", lease.LeaseId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseEdit, Permissions.PropertyView, Permissions.PropertyAdd);

            var currentLease = _leaseRepository.GetNoTracking(lease.LeaseId) ?? throw new InvalidDataException("Invalid lease");
            var currentLeaseStatus = _leaseStatusSolver.GetCurrentLeaseStatus(currentLease?.LeaseStatusTypeCode);

            // Need to check that the user is able to access the current lease as well as has the region for the updated lease.
            currentLease.ThrowIfCannotEditLeaseFile(_user, _userRepository, _projectRepository, _lookupRepository);
            lease.ThrowInvalidRegion(_user, _userRepository);

            // Restrict Contractor lease access to lease team/project team
            lease.ThrowContractorRemovedFromTeam(_user, _userRepository, _projectRepository);

            var leaseWithProperties = AssociatePropertyLeases(lease, userOverrides);

            var currentFileProperties = _propertyLeaseRepository.GetAllByLeaseId(lease.LeaseId);

            // Update marker locations in the context of this file
            foreach (var incomingLeaseProperty in leaseWithProperties.PimsPropertyLeases)
            {
                var matchingProperty = currentFileProperties.FirstOrDefault(c => c.PropertyId == incomingLeaseProperty.PropertyId);
                if (matchingProperty is not null && incomingLeaseProperty.Internal_Id == 0)
                {
                    incomingLeaseProperty.Internal_Id = matchingProperty.Internal_Id;
                }

                // If the property is not new, check if the marker location has been updated.
                if (incomingLeaseProperty.Internal_Id != 0)
                {
                    var existingFileProperty = currentFileProperties.FirstOrDefault(x => x.Internal_Id == incomingLeaseProperty.Internal_Id);

                    if (_propertyLocationSolver.CanEditFilePropertyLocation(incomingLeaseProperty, existingFileProperty))
                    {
                        _propertyService.UpdateFilePropertyLocation(incomingLeaseProperty, existingFileProperty);
                        incomingLeaseProperty.Location = existingFileProperty?.Location;
                    }

                    if (_propertyLocationSolver.CanEditFilePropertyBoundary(incomingLeaseProperty, existingFileProperty))
                    {
                        _propertyService.UpdateFilePropertyBoundary(incomingLeaseProperty, existingFileProperty);
                        incomingLeaseProperty.Boundary = existingFileProperty?.Boundary;
                    }
                }
                else
                {
                    // New property needs to be added
                    _propertyService.PopulateNewFileProperty(incomingLeaseProperty);
                }
            }

            if (!_leaseStatusSolver.CanEditProperties(currentLeaseStatus) && !_user.HasPermission(Permissions.SystemAdmin))
            {
                throw new BusinessRuleViolationException("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
            }

            _propertyLeaseRepository.UpdatePropertyLeases(lease.Internal_Id, leaseWithProperties.PimsPropertyLeases);

            List<PimsPropertyLease> differenceSet = currentFileProperties.Where(x => !lease.PimsPropertyLeases.Any(y => y.Internal_Id == x.Internal_Id)).ToList();
            foreach (var deletedProperty in differenceSet)
            {
                if (_propertyLeaseRepository.LeaseFilePropertyInCompensationReq(deletedProperty.PropertyLeaseId))
                {
                    throw new BusinessRuleViolationException("Lease File property can not be removed since it's assigned as a property for a compensation requisition");
                }

                if (_propertyOperationService.GetOperationsForProperty(deletedProperty.PropertyId).Count > 0)
                {
                    throw new BusinessRuleViolationException("This property cannot be deleted because it is part of a subdivision or consolidation");
                }

                var totalAssociationCount = _propertyRepository.GetAllAssociationsCountById(deletedProperty.PropertyId);
                if (totalAssociationCount <= 1)
                {
                    _leaseRepository.CommitTransaction(); // TODO: this can only be removed if cascade deletes are implemented. EF executes deletes in alphabetic order.
                    _propertyRepository.Delete(deletedProperty.Property);
                }
            }

            _propertyLeaseRepository.CommitTransaction();

            return _leaseRepository.Get(lease.Internal_Id);
        }

        public IEnumerable<PimsLeaseRenewal> GetRenewalsByLeaseId(long leaseId)
        {
            _logger.LogInformation("Getting renewals on lease {leaseId}", leaseId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);
            _user.ThrowInvalidAccessToLeaseFile(_userRepository, _leaseRepository, _projectRepository, leaseId);

            return _renewalRepository.GetByLeaseId(leaseId);
        }

        public IEnumerable<PimsLeaseChecklistItem> GetChecklistItems(long id)
        {
            _logger.LogInformation("Getting Lease checklist with Id: {id}", id);
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);
            _user.ThrowInvalidAccessToLeaseFile(_userRepository, _leaseRepository, _projectRepository, id);

            var checklistItems = _leaseRepository.GetAllChecklistItemsByLeaseId(id);

            var lease = _leaseRepository.Get(id);
            AppendNewItemsToChecklist(lease, ref checklistItems);

            return checklistItems;
        }

        public PimsLease UpdateChecklistItems(long leaseId, IList<PimsLeaseChecklistItem> checklistItems)
        {
            checklistItems.ThrowIfNull(nameof(checklistItems));

            _logger.LogInformation("Updating Lease checklist with id: {leaseId}", leaseId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseEdit);
            _user.ThrowInvalidAccessToLeaseFile(_userRepository, _leaseRepository, _projectRepository, leaseId);

            var currentLease = _leaseRepository.GetNoTracking(leaseId) ?? throw new InvalidDataException("Invalid lease");
            var currentLeaseStatus = _leaseStatusSolver.GetCurrentLeaseStatus(currentLease?.LeaseStatusTypeCode);
            if (!_leaseStatusSolver.CanEditChecklists(currentLeaseStatus))
            {
                throw new BusinessRuleViolationException("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
            }

            // Get the current checklist items for this acquisition file.
            currentLease.ThrowIfCannotEditLeaseFile(_user, _userRepository, _projectRepository, _lookupRepository);
            var currentItems = _leaseRepository.GetAllChecklistItemsByLeaseId(leaseId).ToDictionary(ci => ci.LeaseChecklistItemId);

            foreach (var incomingItem in checklistItems)
            {
                if (!currentItems.TryGetValue(incomingItem.LeaseChecklistItemId, out var existingItem) && incomingItem.LeaseChecklistItemId != 0)
                {
                    throw new BadRequestException($"Cannot update checklist item. Item with Id: {incomingItem.LeaseChecklistItemId} not found.");
                }

                // Only update checklist items that changed.
                if (existingItem == null)
                {
                    _leaseRepository.AddChecklistItem(incomingItem);
                }
                else if (existingItem.ChklstItemStatusTypeCode != incomingItem.ChklstItemStatusTypeCode)
                {
                    _leaseRepository.UpdateChecklistItem(incomingItem);
                }
            }

            _leaseRepository.CommitTransaction();

            return _leaseRepository.Get(leaseId);
        }

        public IEnumerable<PimsLeaseStakeholderType> GetAllStakeholderTypes()
        {
            return _leaseRepository.GetAllLeaseStakeholderTypes();
        }

        public IEnumerable<PimsLeaseConsultation> GetConsultations(long leaseId)
        {
            _logger.LogInformation("Getting lease consultations with Lease id: {leaseId}", leaseId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);
            _user.ThrowInvalidAccessToLeaseFile(_userRepository, _leaseRepository, _projectRepository, leaseId);

            return _consultationRepository.GetConsultationsByLease(leaseId);
        }

        public PimsLeaseConsultation GetConsultationById(long consultationId)
        {
            _logger.LogInformation("Getting consultation with id: {consultationId}", consultationId);
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);

            var currentConsultation = _consultationRepository.GetConsultationById(consultationId);
            _user.ThrowInvalidAccessToLeaseFile(_userRepository, _leaseRepository, _projectRepository, currentConsultation.LeaseId);

            return currentConsultation;
        }

        public PimsLeaseConsultation AddConsultation(PimsLeaseConsultation consultation)
        {
            _user.ThrowIfNotAuthorized(Permissions.LeaseEdit);

            var currentLease = _leaseRepository.GetNoTracking(consultation.LeaseId) ?? throw new InvalidDataException("Invalid lease");
            var currentLeaseStatus = _leaseStatusSolver.GetCurrentLeaseStatus(currentLease?.LeaseStatusTypeCode);
            if (!_leaseStatusSolver.CanEditOrDeleteConsultation(currentLeaseStatus))
            {
                throw new BusinessRuleViolationException("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
            }

            currentLease.ThrowIfCannotEditLeaseFile(_user, _userRepository, _projectRepository, _lookupRepository);

            var newConsultation = _consultationRepository.AddConsultation(consultation);
            _consultationRepository.CommitTransaction();

            return newConsultation;
        }

        public PimsLeaseConsultation UpdateConsultation(PimsLeaseConsultation consultation)
        {
            _user.ThrowIfNotAuthorized(Permissions.LeaseEdit);

            var currentLease = _leaseRepository.GetNoTracking(consultation.LeaseId) ?? throw new InvalidDataException("Invalid lease");
            var currentLeaseStatus = _leaseStatusSolver.GetCurrentLeaseStatus(currentLease.LeaseStatusTypeCode);
            if (!_leaseStatusSolver.CanEditOrDeleteConsultation(currentLeaseStatus))
            {
                throw new BusinessRuleViolationException("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
            }

            currentLease.ThrowIfCannotEditLeaseFile(_user, _userRepository, _projectRepository, _lookupRepository);
            _user.ThrowInvalidAccessToLeaseFile(currentLease, _userRepository, _projectRepository);

            var updatedConsultation = _consultationRepository.UpdateConsultation(consultation);
            _consultationRepository.CommitTransaction();

            return updatedConsultation;
        }

        public bool DeleteConsultation(long consultationId)
        {
            _user.ThrowIfNotAuthorized(Permissions.LeaseEdit);

            var consultation = _consultationRepository.GetConsultationById(consultationId);
            var currentLease = _leaseRepository.GetNoTracking(consultation.LeaseId) ?? throw new InvalidDataException("Invalid lease");
            var currentLeaseStatus = _leaseStatusSolver.GetCurrentLeaseStatus(currentLease.LeaseStatusTypeCode);
            if (!_leaseStatusSolver.CanEditOrDeleteConsultation(currentLeaseStatus))
            {
                throw new BusinessRuleViolationException("The file you are editing is not active, so you cannot save changes. Refresh your browser to see file state.");
            }

            currentLease.ThrowIfCannotEditLeaseFile(_user, _userRepository, _projectRepository, _lookupRepository);
            bool deleteResult = _consultationRepository.TryDeleteConsultation(consultationId);
            _consultationRepository.CommitTransaction();

            return deleteResult;
        }

        public IEnumerable<PimsLeaseLicenseTeam> GetTeamMembers()
        {
            _logger.LogInformation("Getting lease team members");
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);

            var pimsUser = _userRepository.GetUserInfoByKeycloakUserId(_user.GetUserKey());
            var teamMembers = _leaseRepository.GetTeamMembers(UserContextModel.FromPimsUser(pimsUser));

            var persons = teamMembers.Where(x => x.Person != null).GroupBy(x => x.PersonId).Select(x => x.First()).ToList();
            var organizations = teamMembers.Where(x => x.Organization != null).GroupBy(x => x.OrganizationId).Select(x => x.First()).ToList();

            List<PimsLeaseLicenseTeam> teamFilterOptions = new();
            teamFilterOptions.AddRange(persons);
            teamFilterOptions.AddRange(organizations);

            return teamFilterOptions;
        }

        public PimsLease GetLeaseAssociations(long leaseId)
        {
            _logger.LogInformation("Getting lease associations");
            _user.ThrowIfNotAuthorized(Permissions.LeaseView);

            PimsLease pimsLease = _leaseRepository.GetLeaseAssociations(leaseId);

            return pimsLease;
        }

        public bool CanEdit(PimsLease lease)
        {
            return lease.CanEditLeaseFile(_user, _userRepository, _projectRepository, _lookupRepository);
        }

        /// <summary>
        /// Validate that changing the Lease Account type is valid.
        /// If current status is Payable there shouldn't be any Payees or Compensation Requisitions to make the switch.
        /// When is Receivable there shouldn't be any Tenants assigned.
        /// </summary>
        /// <param name="currentLease"></param>
        /// <param name="updatedLease"></param>
        /// <exception cref="BusinessRuleViolationException">Thrown when the lease account type change is not valid.</exception>
        private static void ValidateLeaseAccountTypeChange(PimsLease currentLease, PimsLease updatedLease)
        {
            if ((currentLease.LeasePayRvblTypeCode == LeasePaymentReceivableTypes.PYBLBCTFA.ToString() || currentLease.LeasePayRvblTypeCode.ToString() == LeasePaymentReceivableTypes.PYBLMOTI.ToString())
                && updatedLease.LeasePayRvblTypeCode == LeasePaymentReceivableTypes.RCVBL.ToString())
            {
                if (currentLease.PimsCompensationRequisitions.Count > 0 || currentLease.PimsLeaseStakeholders.Count > 0)
                {
                    throw new BusinessRuleViolationException("This file has active Payees or Compensation Requisitions which should be removed prior to switching to a 'Receivable' Lease.");
                }
            }
            else if (currentLease.LeasePayRvblTypeCode == LeasePaymentReceivableTypes.RCVBL.ToString() && currentLease.PimsLeaseStakeholders.Count > 0)
            {
                throw new BusinessRuleViolationException("This file has active Tenants which should be removed prior to switching to a 'Payable' Lease.");
            }
        }

        /// <summary>
        /// Active leases must have a commencement date and, unless they are month to month, an expiry date.
        /// </summary>
        /// <param name="lease">The lease to validate.</param>
        /// <exception cref="BusinessRuleViolationException">Thrown when a required agreement date is missing.</exception>
        private static void ValidateActiveLeaseAgreementDates(PimsLease lease)
        {
            if (lease.LeaseStatusTypeCode != LeaseStatusTypes.ACTIVE.ToString())
            {
                return;
            }

            if (!lease.OrigStartDate.HasValue || (!lease.OrigExpiryDate.HasValue && !lease.IsMonthToMonth))
            {
                throw new BusinessRuleViolationException(lease.IsMonthToMonth
                    ? "Active month to month leases must have a commencement date"
                    : "Active leases must have commencement and expiry dates");
            }
        }

        private static void ValidateRenewalDates(PimsLease lease, PimsLease currentLease, IEnumerable<UserOverrideCode> userOverrides)
        {
            if (lease.LeaseStatusTypeCode != LeaseStatusTypes.ACTIVE.ToString())
            {
                return;
            }

            List<Tuple<long, DateTime, DateTime>> renewalDates = new();
            bool renewalsModified = false;

            foreach (var renewal in lease.PimsLeaseRenewals)
            {
                var currentRenewal = currentLease.PimsLeaseRenewals.FirstOrDefault(x => x.LeaseRenewalId == renewal.LeaseRenewalId);
                renewalsModified = currentLease.PimsLeaseRenewals.Count != lease.PimsLeaseRenewals.Count
                    || !currentRenewal.Equals(renewal);

                if (renewal.IsExercised == true)
                {
                    if (!renewal.CommencementDt.HasValue)
                    {
                        throw new BusinessRuleViolationException("Exercised renewals must have a commencement date");
                    }
                    else if (renewal.ExpiryDt.HasValue)
                    {
                        renewalDates.Add(new Tuple<long, DateTime, DateTime>(renewal.LeaseRenewalId, renewal.CommencementDt.Value, renewal.ExpiryDt.Value));
                    }
                }
            }

            // Sort agreement dates/renewals by start date.
            renewalDates.Sort((a, b) => DateTime.Compare(a.Item2, b.Item2));

            ValidateActiveLeaseAgreementDates(lease);

            // Month to month leases do not require an expiry date, in which case there is no agreement end to compare renewals against.
            DateTime? currentEndDate = lease.OrigExpiryDate;
            if (currentEndDate.HasValue && DateTime.Compare(currentEndDate.Value, lease.OrigStartDate.Value) <= 0 && renewalsModified)
            {
                throw new BusinessRuleViolationException("The lease commencement date must be before its expiry date");
            }

            for (int i = 0; i < renewalDates.Count; i++)
            {
                var startDate = renewalDates[i].Item2;
                var endDate = renewalDates[i].Item3;

                if (DateTime.Compare(endDate, startDate) <= 0)
                {
                    throw new BusinessRuleViolationException("The expiry date of your renewal should be later than its commencement date");
                }

                if (currentEndDate.HasValue && DateTime.Compare(currentEndDate.Value, startDate) >= 0 && renewalsModified && !userOverrides.Contains(UserOverrideCode.CommencementOverlapExpiryDate))
                {
                    throw new UserOverrideException(UserOverrideCode.CommencementOverlapExpiryDate, "The commencement date of your renewal should be later than the previous expiry date (agreement or renewal).\n\nDo you want to proceed?");
                }

                currentEndDate = endDate;
            }
        }

        private void ValidateNewTotalAllowableCompensation(long currentLeaseFileId, decimal? newAllowableCompensation)
        {
            if (newAllowableCompensation is null)
            {
                return;
            }

            IEnumerable<PimsCompReqFinancial> allFinalFinancialsOnFile = _compReqFinancialService.GetAllByLeaseFileId(currentLeaseFileId, true);
            var currentActualCompensation = allFinalFinancialsOnFile.Aggregate(0m, (acc, f) => acc + (f.TotalAmt ?? 0m));
            if (newAllowableCompensation < currentActualCompensation)
            {
                throw new BusinessRuleViolationException("The Total Allowable Compensation value cannot be saved because the value provided is less than current sum of the final compensation requisitions in this file. " +
                    "\n\nTo continue, adjust the value to accommodate the existing compensation requisitions in the file or contact your system administrator to adjust final compensations.");
            }
        }

        private PimsLeaseNote GeneratePimsLeaseNote(PimsLease currentLease, PimsLease lease)
        {
            var leaseStatuses = _lookupRepository.GetAllLeaseStatusTypes();
            string currentStatusDescription = leaseStatuses.FirstOrDefault(x => x.Id == currentLease.LeaseStatusTypeCode).Description.ToUpper();
            string newStatusDescription = leaseStatuses.FirstOrDefault(x => x.Id == lease.LeaseStatusTypeCode).Description.ToUpper();

            StringBuilder leaseNoteTextValue = new();
            PimsLeaseNote leaseNote = new()
            {
                LeaseId = currentLease.LeaseId,
                AppCreateTimestamp = DateTime.Now,
                AppCreateUserid = User.GetUsername(),
                Note = new PimsNote()
                {
                    IsSystemGenerated = true,
                    NoteTxt = leaseNoteTextValue.Append($"Lease status changed from {currentStatusDescription} to {newStatusDescription}").ToString(),
                    AppCreateTimestamp = DateTime.Now,
                    AppCreateUserid = User.GetUsername(),
                },
            };

            if (lease.LeaseStatusTypeCode == LeaseStatusTypes.DISCARD.ToString() || lease.LeaseStatusTypeCode == LeaseStatusTypes.TERMINATED.ToString())
            {
                leaseNoteTextValue.Append(". Reason: ");
                if (lease.LeaseStatusTypeCode == LeaseStatusTypes.DISCARD.ToString())
                {
                    leaseNoteTextValue.Append($"{lease.CancellationReason}.");
                }
                else
                {
                    leaseNoteTextValue.Append($"{lease.TerminationReason}.");
                }

                leaseNote.Note.NoteTxt = leaseNoteTextValue.ToString();
            }

            return leaseNote;
        }

        /// <summary>
        /// Attempt to associate property leases with real properties in the system using the pid/pin identifiers.
        /// Do not attempt to update any preexisiting properties, simply refer to them by id.
        ///
        /// By default, do not allow a property with existing leases to be associated unless the userOverride flag is true.
        /// </summary>
        /// <param name="lease"></param>
        /// <param name="userOverrides"></param>
        /// <returns></returns>
        private PimsLease AssociatePropertyLeases(PimsLease lease, IEnumerable<UserOverrideCode> userOverrides)
        {

            // Get the set of already-attached property IDs for this lease
            var attachedPropertyIds = lease.LeaseId != 0 ? _propertyLeaseRepository.GetAllByLeaseId(lease.LeaseId).Select(x => x.PropertyId).ToHashSet() : new HashSet<long>();

            MatchProperties(lease, userOverrides, attachedPropertyIds);

            foreach (var propertyLease in lease.PimsPropertyLeases)
            {
                PimsProperty property = propertyLease.Property;
                var existingPropertyLeases = _propertyLeaseRepository.GetAllByPropertyId(property.PropertyId);
                var propertyWithAssociations = _propertyRepository.GetAllAssociationsById(property.PropertyId);
                var isPropertyOnOtherLease = existingPropertyLeases.Any(p => p.LeaseId != lease.Internal_Id);
                var isPropertyOnThisLease = existingPropertyLeases.Any(p => p.LeaseId == lease.Internal_Id);
                var isDisposedOrRetired = existingPropertyLeases.Any(p => p.Property.IsRetired.HasValue && p.Property.IsRetired.Value)
                    || propertyWithAssociations?.PimsDispositionFileProperties?.Any(d => d.DispositionFile.DispositionFileStatusTypeCode == DispositionFileStatusTypes.COMPLETE.ToString()) == true;

                if (isPropertyOnOtherLease && !isPropertyOnThisLease && !userOverrides.Contains(UserOverrideCode.AddPropertyToInventory))
                {
                    var genericOverrideErrorMsg = $"is attached to L-File # {existingPropertyLeases.FirstOrDefault().Lease.LFileNo}. Continue?";
                    if (propertyLease?.Property?.Pin != null)
                    {
                        throw new UserOverrideException(UserOverrideCode.AddPropertyToInventory, $"PIN {propertyLease?.Property?.Pin.ToString() ?? string.Empty} {genericOverrideErrorMsg}");
                    }
                    if (propertyLease?.Property?.Pid != null)
                    {
                        throw new UserOverrideException(UserOverrideCode.AddPropertyToInventory, $"PID {propertyLease?.Property?.Pid.ToString() ?? string.Empty} {genericOverrideErrorMsg}");
                    }
                    string overrideError = $"Lng/Lat {propertyLease?.Property?.Location.Coordinate.X.ToString(CultureInfo.CurrentCulture) ?? string.Empty}, " +
                        $"{propertyLease?.Property?.Location.Coordinate.Y.ToString(CultureInfo.CurrentCulture) ?? string.Empty} {genericOverrideErrorMsg}";

                    throw new UserOverrideException(UserOverrideCode.AddPropertyToInventory, overrideError);
                }

                if (isDisposedOrRetired && !isPropertyOnThisLease)
                {
                    throw new BusinessRuleViolationException("Disposed or retired properties may not be added to a Lease. Remove any disposed or retired properties before continuing.");
                }

                // If the property exist dont update it, just refer to it by id.
                if (property.Internal_Id != 0)
                {
                    propertyLease.PropertyId = property.PropertyId;
                    propertyLease.Property = null;
                }
            }

            return lease;
        }

        private void MatchProperties(PimsLease lease, IEnumerable<UserOverrideCode> userOverrides, HashSet<long> alreadyAttachedPropertyIds)
        {
            foreach (var leaseProperty in lease.PimsPropertyLeases)
            {
                if (leaseProperty.Property.Pid.HasValue)
                {
                    var pid = leaseProperty.Property.Pid.Value;
                    try
                    {
                        var foundProperty = _propertyRepository.GetByPid(pid, true);

                        // Only block if this is a new retired property
                        if (foundProperty.IsRetired.HasValue && foundProperty.IsRetired.Value && !alreadyAttachedPropertyIds.Contains(foundProperty.Internal_Id))
                        {
                            throw new BusinessRuleViolationException("New retired property can not be added.");
                        }

                        leaseProperty.PropertyId = foundProperty.Internal_Id;
                        _propertyService.UpdateLocation(leaseProperty.Property, ref foundProperty, userOverrides);
                        leaseProperty.Property = foundProperty;
                    }
                    catch (KeyNotFoundException)
                    {
                        _logger.LogDebug("Adding new property with pid:{pid}", pid);
                        _propertyService.PopulateNewProperty(leaseProperty.Property, true, false);
                    }
                }
                else if (leaseProperty.Property.Pin.HasValue)
                {
                    var pin = leaseProperty.Property.Pin.Value;
                    try
                    {
                        var foundProperty = _propertyRepository.GetByPin(pin, true);

                        // Only block if this is a new retired property
                        if (foundProperty.IsRetired.HasValue && foundProperty.IsRetired.Value && !alreadyAttachedPropertyIds.Contains(foundProperty.Internal_Id))
                        {
                            throw new BusinessRuleViolationException("New retired property can not be added.");
                        }

                        leaseProperty.PropertyId = foundProperty.Internal_Id;
                        _propertyService.UpdateLocation(leaseProperty.Property, ref foundProperty, userOverrides);
                        leaseProperty.Property = foundProperty;
                    }
                    catch (KeyNotFoundException)
                    {
                        _logger.LogDebug("Adding new property with pin:{pin}", pin);
                        _propertyService.PopulateNewProperty(leaseProperty.Property, true, false);
                    }
                }
                else if (!string.IsNullOrWhiteSpace(leaseProperty.Property.SurveyPlanNumber))
                {
                    var plan = leaseProperty.Property.SurveyPlanNumber;
                    try
                    {
                        var foundProperty = _propertyRepository.GetWithOnlyPlan(plan);
                        if (foundProperty.IsRetired.HasValue && foundProperty.IsRetired.Value)
                        {
                            throw new BusinessRuleViolationException("Retired property can not be selected.");
                        }

                        leaseProperty.PropertyId = foundProperty.Internal_Id;
                        _propertyService.UpdateLocation(leaseProperty.Property, ref foundProperty, userOverrides);
                        leaseProperty.Property = foundProperty;
                    }
                    catch (KeyNotFoundException)
                    {
                        _logger.LogDebug("Adding new property with no pid or pin. plan:{plan}", plan);
                        leaseProperty.Property = _propertyService.PopulateNewProperty(leaseProperty.Property);
                    }
                }
                else
                {
                    _logger.LogDebug("Adding new property without a pid or pin");
                    _propertyService.PopulateNewProperty(leaseProperty.Property, true, false);
                }
            }
        }

        private List<PimsLeaseChecklistItem> GetActiveChecklistItemsForLease()
        {
            List<PimsLeaseChecklistItem> chklistItems = new();
            foreach (var itemType in _leaseRepository.GetAllChecklistItemTypes().Where(x => !x.IsExpiredType() && !x.IsDisabled))
            {
                PimsLeaseChecklistItem checklistItem = new()
                {
                    LeaseChklstItemTypeCode = itemType.LeaseChklstItemTypeCode,
                    ChklstItemStatusTypeCode = ChecklistItemStatusTypes.INCOMP.ToString(),
                };

                chklistItems.Add(checklistItem);
            }

            return chklistItems;
        }

        private void AppendNewItemsToChecklist(PimsLease lease, ref List<PimsLeaseChecklistItem> pimsLeaseChecklistItems)
        {
            PimsChklstItemStatusType incompleteStatusType = _lookupRepository.GetAllChecklistItemStatusTypes().FirstOrDefault(cst => cst.Id == ChecklistItemStatusTypes.INCOMP.ToString());
            foreach (var itemType in _leaseRepository.GetAllChecklistItemTypes().Where(x => !x.IsExpiredType() && !x.IsDisabled))
            {
                if (!pimsLeaseChecklistItems.Any(cli => cli.LeaseChklstItemTypeCode == itemType.LeaseChklstItemTypeCode))
                {
                    var checklistItem = new PimsLeaseChecklistItem
                    {
                        LeaseChklstItemTypeCode = itemType.LeaseChklstItemTypeCode,
                        LeaseChklstItemTypeCodeNavigation = itemType,
                        ChklstItemStatusTypeCode = incompleteStatusType.Id,
                        LeaseId = lease.LeaseId,
                        ChklstItemStatusTypeCodeNavigation = incompleteStatusType,
                    };

                    pimsLeaseChecklistItems.Add(checklistItem);
                }
            }
        }

        private void ValidateStakeholdersDependency(long leaseId, IEnumerable<PimsLeaseStakeholder> stakeholders)
        {
            var currentLease = _leaseRepository.GetNoTracking(leaseId);
            var compensationRequisitions = _compensationRequisitionRepository.GetAllByLeaseFileId(leaseId);

            if (compensationRequisitions.Count == 0)
            {
                return;
            }

            foreach (var compReq in compensationRequisitions)
            {
                var leasePayeesCompensationRequisitions = compReq.PimsCompReqLeasePayees;
                if (leasePayeesCompensationRequisitions is null || leasePayeesCompensationRequisitions.Count == 0)
                {
                    continue;
                }

                // Check for lease payees
                foreach (var leasePayeeCompReq in leasePayeesCompensationRequisitions)
                {
                    if (!stakeholders.Any(x => x.Internal_Id.Equals(leasePayeeCompReq.LeaseStakeholderId))
                        && currentLease.PimsLeaseStakeholders.Any(x => x.Internal_Id.Equals(leasePayeeCompReq.LeaseStakeholderId)))
                    {
                        throw new ForeignKeyDependencyException("Lease File Stakeholder can not be removed since it's assigned as a payee for a compensation requisition");
                    }
                }
            }
        }
    }
}
