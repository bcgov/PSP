using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.FeatureManagement;
using Pims.Api.Services;
using Xunit;

namespace Pims.Api.Test.Services
{
    public class FeatureFlagServiceTest
    {
        [Fact]
        public async Task GetAsync_ReturnsAllConfiguredFlagsWithEvaluatedStates()
        {
            var configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string>
            {
                ["feature_management:feature_flags:0:id"] = "Notifications",
                ["feature_management:feature_flags:0:enabled"] = "true",
                ["feature_management:feature_flags:1:id"] = "pmbcUpdate",
                ["feature_management:feature_flags:1:enabled"] = "false",
            }).Build();

            var services = new ServiceCollection();
            services.AddSingleton<IConfiguration>(configuration);
            services.AddLogging();
            services.AddFeatureManagement();
            using var provider = services.BuildServiceProvider();
            var service = new FeatureFlagService(provider.GetRequiredService<IVariantFeatureManager>());

            var result = (await service.GetAsync()).ToDictionary(flag => flag.FeatureName);

            Assert.Equal(2, result.Count);
            Assert.True(result["Notifications"].Enabled);
            Assert.False(result["pmbcUpdate"].Enabled);
            Assert.True((await service.GetAsync("Notifications")).Enabled);
        }
    }
}
