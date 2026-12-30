using System;
using System.Linq;
using System.Security.Claims;
using Pims.Core.Exceptions;
using Pims.Core.Extensions;
using Pims.Dal.Entities;
using Pims.Dal.Repositories;

namespace Pims.Api.Helpers.Extensions
{
    public static class ManagementFileExtensions
    {
        public static void ThrowMissingContractorInTeam(this PimsManagementFile managementFile, ClaimsPrincipal principal, IUserRepository userRepository, IProjectRepository projectRepository)
        {
            ArgumentNullException.ThrowIfNull(managementFile);
            ArgumentNullException.ThrowIfNull(principal);

            var pimsUser = userRepository.GetUserInfoByKeycloakUserId(principal.GetUserKey());
            PimsProject project = managementFile.ProjectId.HasValue ? projectRepository.TryGet(managementFile.ProjectId.Value) : null;

            if (!managementFile.HasAccessToFile(pimsUser, project))
            {
                throw new ContractorNotInTeamException("As a contractor, you must add yourself as a team member to the file in order to create or save changes.");
            }
        }

        public static void ThrowContractorRemovedFromTeam(this PimsManagementFile managementFile, ClaimsPrincipal principal, IUserRepository userRepository, IProjectRepository projectRepository)
        {
            ArgumentNullException.ThrowIfNull(managementFile);
            ArgumentNullException.ThrowIfNull(principal);

            var pimsUser = userRepository.GetUserInfoByKeycloakUserId(principal.GetUserKey());
            PimsProject project = managementFile.ProjectId.HasValue ? projectRepository.TryGet(managementFile.ProjectId.Value) : null;

            if (!managementFile.HasAccessToFile(pimsUser, project))
            {
                throw new ContractorNotInTeamException("Contractors cannot remove themselves from a Management file. Please contact the admin at pims@gov.bc.ca");
            }
        }

        public static bool HasAccessToFile(this PimsManagementFile managementFile, PimsUser pimsUser, PimsProject project)
        {
            if (managementFile is null || pimsUser is null)
            {
                return false;
            }

            if (pimsUser.IsContractor)
            {
                var onTeamOrProject = managementFile.PimsManagementFileTeams.Any(x => x.PersonId == pimsUser.PersonId)
                    || (project != null && project.PimsProjectPeople.Any(x => x.PersonId == pimsUser.PersonId));

                return onTeamOrProject && managementFile.RegionCode != null && pimsUser.PimsRegionUsers.Any(ur => ur.RegionCode == managementFile.RegionCode.Value);
            }

            // Regular (non-contractor) users have access across regions
            return true;
        }

        public static void ThrowIfCannotEditManagementFile(this PimsManagementFile managementFile, ClaimsPrincipal principal, IUserRepository userRepository, IProjectRepository projectRepository, ILookupRepository lookupRepository)
        {
            ArgumentNullException.ThrowIfNull(principal);
            ArgumentNullException.ThrowIfNull(managementFile);

            var pimsUser = userRepository.GetUserInfoByKeycloakUserId(
                principal.GetUserKey());

            // Check if contractor is not in team
            var project = managementFile.Project
                ?? (managementFile.ProjectId.HasValue
                    ? projectRepository?.TryGet(managementFile.ProjectId.Value)
                    : null);

            if (pimsUser?.IsContractor == true && !managementFile.HasAccessToFile(pimsUser, project))
            {
                throw new ContractorNotInTeamException(
                    "Contractor is not assigned to the Management File's team or the associated Project's team");
            }

            // General edit access check
            if (!managementFile.CanEditManagementFile(
                principal,
                userRepository,
                projectRepository,
                lookupRepository))
            {
                throw new NotAuthorizedException(
                    "User does not have edit access to this Management File");
            }
        }

        public static bool CanEditManagementFile(this PimsManagementFile managementFile, ClaimsPrincipal principal, IUserRepository userRepository, IProjectRepository projectRepository, ILookupRepository lookupRepository)
        {
            ArgumentNullException.ThrowIfNull(principal);
            ArgumentNullException.ThrowIfNull(managementFile);

            var pimsUser = userRepository.GetUserInfoByKeycloakUserId(
                principal.GetUserKey());

            var project = managementFile.Project
                ?? (managementFile.ProjectId.HasValue
                    ? projectRepository?.TryGet(managementFile.ProjectId.Value)
                    : null);

            var cannotDetermineRegion = lookupRepository.GetAllRegions()
                .FirstOrDefault(x => x.RegionName == "Cannot determine");

            return managementFile.CanEditManagementFile(
                pimsUser,
                project,
                cannotDetermineRegion?.RegionCode);
        }

        private static bool CanEditManagementFile(this PimsManagementFile managementFile, PimsUser pimsUser, PimsProject project, short? cannotDetermineRegionCode)
        {
            if (managementFile is null || pimsUser is null)
            {
                return false;
            }

            var isOnAcquisitionTeam =
                managementFile.PimsManagementFileTeams.Any(
                    x => x.PersonId == pimsUser.PersonId);

            var isOnProjectTeam =
                project != null &&
                project.PimsProjectPeople.Any(
                    x => x.PersonId == pimsUser.PersonId);

            if (pimsUser.IsContractor)
            {
                return (isOnAcquisitionTeam || isOnProjectTeam)
                    && pimsUser.PimsRegionUsers.Any(
                        ur => ur.RegionCode == managementFile.RegionCode);
            }

            var isCannotDetermineRegion =
                cannotDetermineRegionCode != null &&
                managementFile.RegionCode == cannotDetermineRegionCode;

            return isCannotDetermineRegion
                || pimsUser.PimsRegionUsers.Any(
                    ur => ur.RegionCode == managementFile.RegionCode)
                || isOnAcquisitionTeam
                || isOnProjectTeam;
        }
    }
}
