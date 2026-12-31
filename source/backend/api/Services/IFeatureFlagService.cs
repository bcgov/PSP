using System.Collections.Generic;
using System.Threading.Tasks;
using Pims.Api.Models.Requests.Features;

namespace Pims.Api.Services
{
    public interface IFeatureFlagService
    {
        Task<IEnumerable<FeatureFlagModel>> GetAsync();
        Task<FeatureFlagModel> GetAsync(string featureName);
    }
}
