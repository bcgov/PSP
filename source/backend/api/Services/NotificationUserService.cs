using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Logging;
using Pims.Api.Models.Ches;
using Pims.Api.Models.CodeTypes;
using Pims.Api.Models.Models.Concepts.Notification;
using Pims.Api.Models.Requests.Http;
using Pims.Api.Repositories.Ches;
using Pims.Core.Api.Services;
using Pims.Core.Extensions;
using Pims.Core.Security;
using Pims.Dal.Entities;
using Pims.Dal.Helpers.Extensions;
using Pims.Dal.Repositories;

namespace Pims.Api.Services
{
    public class NotificationUserService : BaseService, INotificationUserService
    {
        private readonly ILogger _logger;
        private readonly ClaimsPrincipal _user;
        private readonly INotificationUserOutputRepository _notificationUserOutputRepository;
        private readonly IEmailRepository _chesRepository;
        private readonly IWebHostEnvironment _webHostEnvironment;

        public NotificationUserService(ClaimsPrincipal user, ILogger<NotificationUserService> logger, INotificationUserOutputRepository userOutputRepository, IEmailRepository chesRepository, IWebHostEnvironment webHostEnvironment)
            : base(null, logger)
        {
            _user = user;
            _logger = logger;
            _notificationUserOutputRepository = userOutputRepository;
            _chesRepository = chesRepository;
            _webHostEnvironment = webHostEnvironment;
        }

        public IEnumerable<PimsNotificationUserOutput> SearchNotificationUser(NotificationUserSearchFilterModel filter)
        {
            _logger.LogInformation("Searching all agreements matching the filter: {filter} ", filter);
            _user.ThrowIfNotAuthorized(Permissions.SystemAdmin);

            return _notificationUserOutputRepository.GetAllByFilter(filter);
        }

        public async Task PushNotificationUser(long notificationUserId)
        {
            _logger.LogInformation("Pushing notification with Id: {notificationUserId} ", notificationUserId);
            _user.ThrowIfNotAuthorized(Permissions.SystemAdmin);

            var userNotification = _notificationUserOutputRepository.GetById(notificationUserId);
            if (userNotification.NotificationSentDt is not null)
            {
                return;
            }

            userNotification.NotificationRetryCnt = userNotification.NotificationRetryCnt.HasValue ? ++userNotification.NotificationRetryCnt : 1;

            if (userNotification.NotificationOutputTypeCode == NotificationOutputTypes.EMAIL.ToString())
            {
                EmailRequest emailRequest = await GenerateEmailRequest(userNotification);
                ExternalResponse<EmailResponse> chesResponse;
                if (emailRequest is null)
                {
                    chesResponse = new() { Status = ExternalResponseStatus.Error, Message = "PIMS internal error when building email, Recipient not found" };
                }
                else
                {
                    chesResponse = await _chesRepository.SendEmailAsync(emailRequest);
                }

                switch (chesResponse.Status)
                {
                    case ExternalResponseStatus.Success:
                        {
                            userNotification.NotificationSentDt = DateTime.UtcNow;
                        }
                        break;
                    case ExternalResponseStatus.Error:
                    case ExternalResponseStatus.NotExecuted:
                        {
                            userNotification.NotificationErrorDt = DateOnly.FromDateTime(DateTime.UtcNow);
                            userNotification.NotificationErrorReason = chesResponse.Message;
                        }
                        break;
                }
            }
            else
            {
                userNotification.NotificationSentDt = DateTime.UtcNow;
            }

            _ = await _notificationUserOutputRepository.UpdateAsync(userNotification);

            return;
        }

        private static string GetNotificationSource(PimsNotification notification)
        {
            return notification.NotificationTypeCode switch
            {
                nameof(NotificationTypes.TAKE_SRW)
                or nameof(NotificationTypes.TAKE_LAT)
                or nameof(NotificationTypes.TAKE_LTC)
                or nameof(NotificationTypes.TAKE_LPYBLE)
                or nameof(NotificationTypes.EXPROPH_APPEFFDT)
                or nameof(NotificationTypes.EXPROPH_VESTDT)
                or nameof(NotificationTypes.EXPROPH_ADVPYSVDT)
                or nameof(NotificationTypes.AGMT_SIGND)
                or nameof(NotificationTypes.AGMT_AGMTDT)
                or nameof(NotificationTypes.AGMT_COMPTDT)
                or nameof(NotificationTypes.AGMT_TERMINDT)
                or nameof(NotificationTypes.AGMT_POSNDT)
                or nameof(NotificationTypes.ACQ_DLVDT)
                or nameof(NotificationTypes.NOC) when notification.AcquisitionFile is not null
                    => $"Acquisition File #: {notification.AcquisitionFile.FileNumberFormatted}",

                nameof(NotificationTypes.NOC) when notification.ManagementFile is not null
                    => $"Management File #: M-{notification.ManagementFile.ManagementFileId}",

                nameof(NotificationTypes.L_RENEWAL)
                    => GetLeaseRenewalSource(notification),

                nameof(NotificationTypes.L_ORIG_AGMT_EXPDT)
                    => GetOriginalAgreementExpirySource(notification),

                nameof(NotificationTypes.L_INSURANCE)
                    => GetInsuranceSource(notification),

                nameof(NotificationTypes.L_PERIOD_EXPDT)
                    => GetPeriodExpirySource(notification),

                nameof(NotificationTypes.L_CONSULTFN)
                    => GetConsultationSource(notification),

                nameof(NotificationTypes.DSP_OFFR_EXPDT)
                    => GetDispositionOfferExpirySource(notification),

                nameof(NotificationTypes.DSP_AGMT_AGMTDT)
                or nameof(NotificationTypes.DSP_AGMT_COMPTDT)
                or nameof(NotificationTypes.DSP_AGMT_POSNDT)
                or nameof(NotificationTypes.DSP_AGMT_TERMDT) when notification.DispositionFile is not null
                    => $"Disposition File #: D-{notification.DispositionFile.FileNumber}",
                nameof(NotificationTypes.DSP_SALE_LSTCONDDT) when notification.DispositionSale is not null
                    => GetDispositionSaleLastConditionSource(notification),
                nameof(NotificationTypes.DSP_SALE_COMPTDT) when notification.DispositionSale is not null
                    => GetDispositionSaleCompletionSource(notification),

                _ => string.Empty,
            };
        }

        private static string GetDispositionOfferExpirySource(PimsNotification notification)
        {
            if (notification.DispositionFile is not null)
            {
                return $"Disposition File #: D-{notification.DispositionFile.FileNumber} " +
                       $"and Offer Expiry Date: {notification.DispositionOffer.OfferExpiryDt:yyyy-MM-dd}";
            }
            return string.Empty;
        }

        private static bool IsLeaseReceivable(PimsLease lease)
        {
            return lease.LeasePayRvblTypeCode == LeasePaymentReceivableTypes.RCVBL.ToString();
        }

        private static string GetDispositionSaleLastConditionSource(PimsNotification notification)
        {
            var dispositionSale = notification.DispositionSale;

            return $"Disposition File #: D-{dispositionSale.DispositionFile.FileNumber} and Last Condition Removal Date: {dispositionSale.FinalConditionRemovalDt:yyyy-MM-dd}";
        }

        private static string GetDispositionSaleCompletionSource(PimsNotification notification)
        {
            var dispositionSale = notification.DispositionSale;

            return $"Disposition File #: D-{dispositionSale.DispositionFile.FileNumber} and Sale Completion Date: {dispositionSale.SaleCompletionDt:yyyy-MM-dd}";
        }

        private static string GetOriginalAgreementExpirySource(PimsNotification notification)
        {
            var lease = notification.Lease;

            var text = $"Lease File #: {lease.LFileNo} " +
                $"and Original Agreement Expiry Date: {lease.OrigExpiryDate:yyyy-MM-dd}";

            if (lease.PimsLeaseStakeholders.Count > 0 && IsLeaseReceivable(lease))
            {
                var tenants = GetTenants(lease);
                text += $" with {tenants} as Tenants";
            }

            return text;
        }

        private static string GetLeaseRenewalSource(PimsNotification notification)
        {
            var lease = notification.Lease;

            var text = $"Lease File #: {lease.LFileNo}";

            if (lease.PimsLeaseStakeholders.Count > 0 && IsLeaseReceivable(lease))
            {
                var tenants = GetTenants(lease);
                text += $" with {tenants} as Tenants";
            }

            return text;
        }

        private static string GetInsuranceSource(PimsNotification notification)
        {
            var lease = notification.Lease;

            if (lease.PimsLeaseStakeholders.Count > 0 && IsLeaseReceivable(lease))
            {
                var tenants = GetTenants(lease);

                return $"Lease File #: {lease.LFileNo} " +
                    $"with {tenants} as Tenants. " +
                    $"Insurance for: {notification.Insurance.InsuranceTypeCodeNavigation.Description}";
            }

            return $"Lease File #: {lease.LFileNo} " +
                $"and Insurance for: {notification.Insurance.InsuranceTypeCodeNavigation.Description}";
        }

        private static string GetConsultationSource(PimsNotification notification)
        {
            var lease = notification.Lease;

            if (lease.PimsLeaseStakeholders.Count > 0 && IsLeaseReceivable(lease))
            {
                var tenants = GetTenants(lease);

                return $"Lease File #: {lease.LFileNo} " +
                    $"with {tenants} as Tenants and " +
                    $"First Nation Consultation with status: " +
                    $"{notification.LeaseConsultation.ConsultationOutcomeTypeCodeNavigation.Description}";
            }

            return $"Lease File #: {lease.LFileNo} " +
                $"and First Nation Consultation with status: " +
                $"{notification.LeaseConsultation.ConsultationOutcomeTypeCodeNavigation.Description}";
        }

        private static string GetPeriodExpirySource(PimsNotification notification)
        {
            var lease = notification.Lease;

            if (lease.PimsLeaseStakeholders.Count > 0 && IsLeaseReceivable(lease))
            {
                var tenants = GetTenants(lease);

                return $"Lease File #: {lease.LFileNo} " +
                    $"with {tenants} as Tenants and " +
                    $"Period end date on: {notification.LeasePeriod.PeriodExpiryDate}";
            }

            return $"Lease File #: {lease.LFileNo} " +
                $"and Period end date on: {notification.LeasePeriod.PeriodExpiryDate}";
        }

        private static string GetTenants(PimsLease lease)
        {
            return string.Join(
                ", ",
                lease.PimsLeaseStakeholders
                    .Select(stakeholder =>
                        stakeholder.PersonId.HasValue
                            ? stakeholder.Person.GetFullName()
                            : stakeholder.Organization?.Name)
                    .Where(name => !string.IsNullOrWhiteSpace(name)));
        }

        private async Task<EmailRequest> GenerateEmailRequest(PimsNotificationUserOutput userNotification)
        {
            var emailToContactAddress = userNotification.NotificationUser.User?.Person?.GetEmail();
            var emailToUsername = userNotification.NotificationUser.User?.Person?.GetFullName();
            var notificationTypeCodeDescription = userNotification.NotificationUser.Notification.NotificationTypeCodeNavigation.Description;

            if (emailToContactAddress is null)
            {
                return null;
            }

            string path = Path.Combine(_webHostEnvironment.ContentRootPath, "Resources", "EmailNotification.html");
            if (!File.Exists(path))
            {
                throw new FileNotFoundException("HTML template not found.");
            }

            // Load asynchronously
            string templateBody = await File.ReadAllTextAsync(path);

            EmailRequest newEmail = new()
            {
                Subject = $"PIMS System {notificationTypeCodeDescription}",
                Body = templateBody
                            .Replace("{{userName}}", emailToUsername)
                            .Replace("{{notificationType}}", notificationTypeCodeDescription)
                            .Replace("{{notificationSource}}", GetNotificationSource(userNotification.NotificationUser.Notification)),
            };

            newEmail.To.Add(emailToContactAddress);

            return newEmail;
        }
    }
}
