using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.FeatureManagement;
using Pims.Api.Models.Requests.Features;

namespace Pims.Api.Services
{
    public class FeatureFlagService : IFeatureFlagService
    {
        private readonly IVariantFeatureManager _featureManager;

        public FeatureFlagService(IVariantFeatureManager featureManager)
        {
            _featureManager = featureManager;
        }

        public async Task<IEnumerable<FeatureFlagModel>> GetAsync()
        {
            var featureFlags = new List<FeatureFlagModel>();
            await foreach (var featureName in _featureManager.GetFeatureNamesAsync())
            {
                featureFlags.Add(await GetAsync(featureName));
            }

            return featureFlags;
        }

        public async Task<FeatureFlagModel> GetAsync(string featureName)
        {
            return new FeatureFlagModel
            {
                FeatureName = featureName,
                Enabled = await _featureManager.IsEnabledAsync(featureName),
            };
        }
    }
}
