using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pims.Api.Models.Requests.Features;
using Pims.Api.Services;
using Swashbuckle.AspNetCore.Annotations;


namespace Pims.Api.Areas.Tools.Controllers
{
    /// <summary>
    /// Controller to manage feature flag configurations.
    /// </summary>
    [Authorize]
    [ApiController]
    [Area("Tools")]
    [ApiVersion("1.0")]
    [Route("v{version:apiVersion}/[area]/configuration/features")]
    [Route("[area]/configuration/features")]
    public class FeatureConfigurationController : ControllerBase
    {
        #region Variables
        private readonly IFeatureFlagService _featureFlagService;
        #endregion

        #region Constructors

        /// <summary>
        /// Creates a new instance of the feature configuration controller.
        /// </summary>
        /// <param name="featureFlagService">The feature flag service.</param>
        public FeatureConfigurationController(IFeatureFlagService featureFlagService)
        {
            _featureFlagService = featureFlagService;
        }
        #endregion

        /// <summary>
        /// Gets the status of the specified feature flag.
        /// </summary>
        /// <param name="featureName">The name of the feature flag to check.</param>
        /// <returns>The feature name and its enabled status.</returns>
        [HttpGet("{featureName}")]
        [Produces("application/json")]
        [ProducesResponseType(typeof(FeatureFlagModel), 200)]
        [ProducesResponseType(401)]
        [SwaggerOperation(Tags = new[] { "Tools" })]
        public async Task<IActionResult> GetAsync(string featureName)
        {
            return Ok(await _featureFlagService.GetAsync(featureName));
        }

        /// <summary>
        /// Gets the status of all feature flags.
        /// </summary>
        /// <returns>The list of all feature flags and their enabled status.</returns>
        [HttpGet("all")]
        [Produces("application/json")]
        [ProducesResponseType(typeof(IEnumerable<FeatureFlagModel>), 200)]
        [ProducesResponseType(401)]
        [SwaggerOperation(Tags = new[] { "Tools" })]
        public async Task<IActionResult> GetAsync()
        {
            return Ok(await _featureFlagService.GetAsync());
        }
    }
}
