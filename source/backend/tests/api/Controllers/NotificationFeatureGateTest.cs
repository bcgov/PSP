using System;
using System.Collections.Generic;
using System.Reflection;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Abstractions;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.FeatureManagement;
using Microsoft.FeatureManagement.Mvc;
using Pims.Api.Areas.Admin.Controllers;
using Pims.Api.Areas.Notification.Controllers;
using Pims.Core.Configuration;
using Xunit;

namespace Pims.Api.Test.Controllers
{
    public class NotificationFeatureGateTest
    {
        [Theory]
        [InlineData(typeof(NotificationController), false)]
        [InlineData(typeof(NotificationController), true)]
        [InlineData(typeof(NotificationInboxController), false)]
        [InlineData(typeof(NotificationInboxController), true)]
        [InlineData(typeof(NotificationUserController), false)]
        [InlineData(typeof(NotificationUserController), true)]
        public async Task Gate_BlocksDisabledFeatures_AndContinuesWhenEnabled(Type controllerType, bool enabled)
        {
            var gate = controllerType.GetCustomAttribute<FeatureGateAttribute>();
            Assert.NotNull(gate);
            Assert.Contains(FeatureNames.Notifications, gate.Features);

            var configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string>
            {
                ["feature_management:feature_flags:0:id"] = FeatureNames.Notifications,
                ["feature_management:feature_flags:0:enabled"] = enabled.ToString(),
            }).Build();
            var services = new ServiceCollection();
            services.AddSingleton<IConfiguration>(configuration);
            services.AddLogging();
            services.AddFeatureManagement();
            using var provider = services.BuildServiceProvider();
            using var scope = provider.CreateScope();

            var httpContext = new DefaultHttpContext { RequestServices = scope.ServiceProvider };
            var actionContext = new ActionContext(httpContext, new RouteData(), new ActionDescriptor());
            var filters = new List<IFilterMetadata>();
            var executingContext = new ActionExecutingContext(actionContext, filters, new Dictionary<string, object>(), new object());
            bool invoked = false;

            await gate.OnActionExecutionAsync(executingContext, () =>
            {
                invoked = true;
                return Task.FromResult(new ActionExecutedContext(actionContext, filters, new object()));
            });

            Assert.Equal(enabled, invoked);
            if (enabled)
            {
                Assert.Null(executingContext.Result);
            }
            else
            {
                var result = Assert.IsAssignableFrom<StatusCodeResult>(executingContext.Result);
                Assert.Equal(StatusCodes.Status404NotFound, result.StatusCode);
            }
        }
    }
}
