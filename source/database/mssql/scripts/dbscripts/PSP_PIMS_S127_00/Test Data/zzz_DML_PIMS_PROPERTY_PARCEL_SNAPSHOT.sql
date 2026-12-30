-- Run after the test data has been loaded. The Build export is idempotent and
-- uses the same logic as the upgrade to create missing current snapshots.
-- sqlcmd resolves this path from the dbscripts working directory.
:r PSP_PIMS_S127_00/Build/178_DML_PIMS_PROPERTY_PARCEL_SNAPSHOT.sql
