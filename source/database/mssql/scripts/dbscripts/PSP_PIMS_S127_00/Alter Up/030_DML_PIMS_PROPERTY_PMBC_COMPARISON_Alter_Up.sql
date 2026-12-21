SET XACT_ABORT ON;
GO
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
GO
BEGIN TRANSACTION;
GO
IF @@ERROR <> 0 SET NOEXEC ON;
GO

INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE] ([PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE], [DESCRIPTION], [DISPLAY_ORDER])
VALUES
	(N'Queued', N'Waiting for a worker', 1),
	(N'Processing', N'Comparing properties', 2),
	(N'Completed', N'All work items finished successfully, with none failed or skipped', 3),
	(N'CompletedWithErrors', N'The run finished, but one or more work items failed or were skipped', 4),
	(N'Failed', N'Execution-level failure exhausted the recovery policy', 5)
GO
IF @@ERROR <> 0 SET NOEXEC ON;
GO

INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE] ([PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE], [DESCRIPTION], [DISPLAY_ORDER])
VALUES
	(N'Pending', N'Awaiting an initial attempt', 1),
	(N'Completed', N'Comparison succeeded, including when nothing changed', 2),
	(N'RetryPending', N'Attempt failed and attempts remain', 3),
	(N'Failed', N'Attempts exhausted or error is not retryable', 4),
	(N'Skipped', N'Comparison could not be performed for an identified reason', 5)
GO
IF @@ERROR <> 0 SET NOEXEC ON;
GO

INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE] ([PROPERTY_COMPARISON_OUTCOME_TYPE_CODE], [DESCRIPTION], [DISPLAY_ORDER])
VALUES
	(N'NoChange', N'Compared, nothing differs', 1),
	(N'Updated', N'A new version was created from PMBC', 2),
	(N'UpdatedManualKept', N'Boundary or survey plan updated; the manual legal description was kept although PMBC differs', 3),
	(N'ManualDiffers', N'Nothing updated; PMBC legal description differs from the manual value', 4),
	(N'NotFoundInPmbc', N'No matching PMBC parcel', 5),
	(N'NewerThanPmbcCopy', N'The property data is newer than the PMBC copy in the database', 6)
GO
IF @@ERROR <> 0 SET NOEXEC ON;
GO

COMMIT TRANSACTION;
GO
IF @@ERROR <> 0 SET NOEXEC ON;
GO
DECLARE @Success AS BIT;
SET @Success = 1;
SET NOEXEC OFF;
IF (@Success = 1)
    PRINT 'The database update succeeded';
ELSE
    BEGIN
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
        PRINT 'The database update failed';
    END
GO
