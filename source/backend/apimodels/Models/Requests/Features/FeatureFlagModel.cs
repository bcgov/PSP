namespace Pims.Api.Models.Requests.Features
{
    /// <summary>
    /// Represents a feature flag with its name and enabled status.
    /// </summary>
    public class FeatureFlagModel
    {
        /// <summary>
        /// Feature flag name.
        /// </summary>
        public string FeatureName { get; set; }

        /// <summary>
        /// Indicates whether the feature flag is enabled.
        /// </summary>
        public bool Enabled { get; set; }
    }
}
