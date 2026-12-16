using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Microsoft.FeatureManagement;
using Moq;
using Pims.Api.Models.Concepts.Notification;
using Pims.Api.Models.Models.Concepts.Notification;
using Pims.Api.Models.Requests.Http;
using Pims.Core.Configuration;
using Pims.Scheduler.Configuration;
using Pims.Scheduler.Models;
using Pims.Scheduler.Repositories;
using Pims.Scheduler.Services;
using Xunit;

namespace Pims.Scheduler.Test.Services
{
    public class NotificationUserServiceTests
    {
        [Theory]
        [InlineData(false)]
        [InlineData(true)]
        public async Task Jobs_SkipWhenDisabled_AndSearchWhenEnabled(bool enabled)
        {
            var featureManager = new Mock<IVariantFeatureManager>();
            featureManager.Setup(x => x.IsEnabledAsync(FeatureNames.Notifications, It.IsAny<CancellationToken>()))
                .ReturnsAsync(enabled);
            var repository = new Mock<IPimsNotificationUserRepository>(MockBehavior.Strict);
            var options = new Mock<IOptionsMonitor<PushNotificationsJobOptions>>();
            options.Setup(x => x.CurrentValue).Returns(new PushNotificationsJobOptions());
            if (enabled)
            {
                repository.Setup(x => x.SearchUserNotificationsAsync(It.IsAny<NotificationUserSearchFilterModel>()))
                    .ReturnsAsync(new ExternalResponse<List<NotificationOutputModel>> { Payload = new List<NotificationOutputModel>() });
            }

            var service = new NotificationUserService(
                Mock.Of<ILogger<NotificationUserService>>(),
                repository.Object,
                options.Object,
                featureManager.Object);

            var emailResult = await service.PushEmailUserNotifications();
            var pimsResult = await service.PushPimsUserNotifications();

            Assert.Equal(TaskResponseStatusTypes.SKIPPED, emailResult.Status);
            Assert.Equal(TaskResponseStatusTypes.SKIPPED, pimsResult.Status);
            repository.Verify(x => x.SearchUserNotificationsAsync(It.IsAny<NotificationUserSearchFilterModel>()), enabled ? Times.Exactly(2) : Times.Never());
            repository.VerifyNoOtherCalls();
        }
    }
}
