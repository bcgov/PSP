-- Create sequence dbo.PIMS_PROPERTY_COMPARISON_SCAN_ID_SEQ
PRINT N'Create sequence dbo.PIMS_PROPERTY_COMPARISON_SCAN_ID_SEQ'
GO
CREATE SEQUENCE [dbo].[PIMS_PROPERTY_COMPARISON_SCAN_ID_SEQ]
	AS bigint
	START WITH 1
	INCREMENT BY 1
	MINVALUE 1
	MAXVALUE 2147483647
	NO CYCLE
	CACHE 50
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

-- Create sequence dbo.PIMS_PROPERTY_COMPARISON_WORK_ITEM_ID_SEQ
PRINT N'Create sequence dbo.PIMS_PROPERTY_COMPARISON_WORK_ITEM_ID_SEQ'
GO
CREATE SEQUENCE [dbo].[PIMS_PROPERTY_COMPARISON_WORK_ITEM_ID_SEQ]
	AS bigint
	START WITH 1
	INCREMENT BY 1
	MINVALUE 1
	MAXVALUE 2147483647
	NO CYCLE
	CACHE 50
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

-- Create sequence dbo.PIMS_PROPERTY_BOUNDARY_SNAPSHOT_ID_SEQ
PRINT N'Create sequence dbo.PIMS_PROPERTY_BOUNDARY_SNAPSHOT_ID_SEQ'
GO
CREATE SEQUENCE [dbo].[PIMS_PROPERTY_BOUNDARY_SNAPSHOT_ID_SEQ]
	AS bigint
	START WITH 1
	INCREMENT BY 1
	MINVALUE 1
	MAXVALUE 2147483647
	NO CYCLE
	CACHE 50
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

-- Create the status lookup.
PRINT N'Create table dbo.PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE'
GO
CREATE TABLE [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE] (
	[STATUS_CODE]                            nvarchar(30) NOT NULL,
	[DESCRIPTION]                            nvarchar(200) NOT NULL,
	[IS_DISABLED]                            bit NOT NULL CONSTRAINT [PRCXST_DISABLED_DEF] DEFAULT (CONVERT([bit], (0))),
	[DISPLAY_ORDER]                          int NULL,
	[CONCURRENCY_CONTROL_NUMBER]             bigint NOT NULL CONSTRAINT [PRCXST_CONCURRENCY_DEF] DEFAULT ((1)),
	[DB_CREATE_TIMESTAMP]                    datetime NOT NULL CONSTRAINT [PRCXST_CREATE_DT_DEF] DEFAULT (getutcdate()),
	[DB_CREATE_USERID]                       nvarchar(30) NOT NULL CONSTRAINT [PRCXST_CREATE_USER_DEF] DEFAULT (user_name()),
	[DB_LAST_UPDATE_TIMESTAMP]               datetime NOT NULL CONSTRAINT [PRCXST_UPDATE_DT_DEF] DEFAULT (getutcdate()),
	[DB_LAST_UPDATE_USERID]                  nvarchar(30) NOT NULL CONSTRAINT [PRCXST_UPDATE_USER_DEF] DEFAULT (user_name()),
	CONSTRAINT [PRCXST_PK] PRIMARY KEY CLUSTERED ([STATUS_CODE])
) ON [PRIMARY]
GO

-- Descriptions for PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE.

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Code identifying the execution status.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'STATUS_CODE'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Description of the execution status.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'DESCRIPTION'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Indicates whether the execution status is disabled.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'IS_DISABLED'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Display order of the execution status.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'DISPLAY_ORDER'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Application code is responsible for retrieving the row and then incrementing the value of the CONCURRENCY_CONTROL_NUMBER column',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'CONCURRENCY_CONTROL_NUMBER'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was created.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'DB_CREATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user or proxy account that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'DB_CREATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was created or last updated.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'DB_LAST_UPDATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user or proxy account that created or last updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'DB_LAST_UPDATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE] ([STATUS_CODE], [DESCRIPTION], [DISPLAY_ORDER])
VALUES
	(N'Queued', N'Waiting for a worker', 1),
	(N'Processing', N'Comparing properties', 2),
	(N'Completed', N'All work items finished successfully, with none failed or skipped', 3),
	(N'CompletedWithErrors', N'The run finished, but one or more work items failed or were skipped', 4),
	(N'Failed', N'Execution-level failure exhausted the recovery policy', 5)
GO

PRINT N'Create table dbo.PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE'
GO
CREATE TABLE [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE] (
	[STATUS_CODE]                            nvarchar(20) NOT NULL,
	[DESCRIPTION]                            nvarchar(200) NOT NULL,
	[IS_DISABLED]                            bit NOT NULL CONSTRAINT [PRCJST_DISABLED_DEF] DEFAULT (CONVERT([bit], (0))),
	[DISPLAY_ORDER]                          int NULL,
	[CONCURRENCY_CONTROL_NUMBER]             bigint NOT NULL CONSTRAINT [PRCJST_CONCURRENCY_DEF] DEFAULT ((1)),
	[DB_CREATE_TIMESTAMP]                    datetime NOT NULL CONSTRAINT [PRCJST_CREATE_DT_DEF] DEFAULT (getutcdate()),
	[DB_CREATE_USERID]                       nvarchar(30) NOT NULL CONSTRAINT [PRCJST_CREATE_USER_DEF] DEFAULT (user_name()),
	[DB_LAST_UPDATE_TIMESTAMP]               datetime NOT NULL CONSTRAINT [PRCJST_UPDATE_DT_DEF] DEFAULT (getutcdate()),
	[DB_LAST_UPDATE_USERID]                  nvarchar(30) NOT NULL CONSTRAINT [PRCJST_UPDATE_USER_DEF] DEFAULT (user_name()),
	CONSTRAINT [PRCJST_PK] PRIMARY KEY CLUSTERED ([STATUS_CODE])
) ON [PRIMARY]
GO

-- Descriptions for PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE.

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Code identifying the work-item status.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'STATUS_CODE'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Description of the work-item status.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'DESCRIPTION'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Indicates whether the work-item status is disabled.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'IS_DISABLED'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Display order of the work-item status.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'DISPLAY_ORDER'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Application code is responsible for retrieving the row and then incrementing the value of the CONCURRENCY_CONTROL_NUMBER column',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'CONCURRENCY_CONTROL_NUMBER'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was created.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'DB_CREATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user or proxy account that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'DB_CREATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was created or last updated.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'DB_LAST_UPDATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user or proxy account that created or last updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'DB_LAST_UPDATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE] ([STATUS_CODE], [DESCRIPTION], [DISPLAY_ORDER])
VALUES
	(N'Pending', N'Awaiting an initial attempt', 1),
	(N'Completed', N'Comparison succeeded, including when nothing changed', 2),
	(N'RetryPending', N'Attempt failed and attempts remain', 3),
	(N'Failed', N'Attempts exhausted or error is not retryable', 4),
	(N'Skipped', N'Comparison could not be performed for an identified reason', 5)
GO

-- Create the lookup of possible comparison outcomes.
PRINT N'Create table dbo.PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE'
GO
CREATE TABLE [dbo].[PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE] (
	[OUTCOME_CODE]                           nvarchar(40) NOT NULL,
	[DESCRIPTION]                            nvarchar(200) NOT NULL,
	[IS_DISABLED]                            bit NOT NULL CONSTRAINT [PRCOUT_DISABLED_DEF] DEFAULT (CONVERT([bit], (0))),
	[DISPLAY_ORDER]                          int NULL,
	[CONCURRENCY_CONTROL_NUMBER]             bigint NOT NULL CONSTRAINT [PRCOUT_CONCURRENCY_DEF] DEFAULT ((1)),
	[DB_CREATE_TIMESTAMP]                    datetime NOT NULL CONSTRAINT [PRCOUT_CREATE_DT_DEF] DEFAULT (getutcdate()),
	[DB_CREATE_USERID]                       nvarchar(30) NOT NULL CONSTRAINT [PRCOUT_CREATE_USER_DEF] DEFAULT (user_name()),
	[DB_LAST_UPDATE_TIMESTAMP]               datetime NOT NULL CONSTRAINT [PRCOUT_UPDATE_DT_DEF] DEFAULT (getutcdate()),
	[DB_LAST_UPDATE_USERID]                  nvarchar(30) NOT NULL CONSTRAINT [PRCOUT_UPDATE_USER_DEF] DEFAULT (user_name()),
	CONSTRAINT [PRCOUT_PK] PRIMARY KEY CLUSTERED ([OUTCOME_CODE])
) ON [PRIMARY]
GO

-- Descriptions for PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE.

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Code identifying the comparison outcome.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE',
	@level2type = N'Column', @level2name = N'OUTCOME_CODE'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Description of the comparison outcome.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE',
	@level2type = N'Column', @level2name = N'DESCRIPTION'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Indicates whether the comparison outcome is disabled.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE',
	@level2type = N'Column', @level2name = N'IS_DISABLED'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Display order of the comparison outcome.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE',
	@level2type = N'Column', @level2name = N'DISPLAY_ORDER'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Application code is responsible for retrieving the row and then incrementing the value of the CONCURRENCY_CONTROL_NUMBER column',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE',
	@level2type = N'Column', @level2name = N'CONCURRENCY_CONTROL_NUMBER'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was created.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE',
	@level2type = N'Column', @level2name = N'DB_CREATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user or proxy account that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE',
	@level2type = N'Column', @level2name = N'DB_CREATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was created or last updated.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE',
	@level2type = N'Column', @level2name = N'DB_LAST_UPDATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user or proxy account that created or last updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE',
	@level2type = N'Column', @level2name = N'DB_LAST_UPDATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE] ([OUTCOME_CODE], [DESCRIPTION], [DISPLAY_ORDER])
VALUES
	(N'NoChange', N'Compared, nothing differs', 1),
	(N'Updated', N'A new version was created from PMBC', 2),
	(N'UpdatedManualKept', N'Boundary or survey plan updated; the manual legal description was kept although PMBC differs', 3),
	(N'ManualDiffers', N'Nothing updated; PMBC legal description differs from the manual value', 4),
	(N'NotFoundInPmbc', N'No matching PMBC parcel', 5),
	(N'NewerThanPmbcCopy', N'The property data is newer than the PMBC copy in the database', 6)
GO

PRINT N'Create table dbo.PIMS_PROPERTY_COMPARISON_EXECUTION'
GO
CREATE TABLE [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION]  ( 
	[SCAN_ID]                                bigint NOT NULL CONSTRAINT [PRCMPX_SCAN_ID_DEF] DEFAULT (NEXT VALUE FOR [dbo].[PIMS_PROPERTY_COMPARISON_SCAN_ID_SEQ]),
	[EXECUTION_ID]                           uniqueidentifier NOT NULL,
	[STATUS]                                 nvarchar(30) NOT NULL CONSTRAINT [PRCMPX_STATUS_DEF] DEFAULT (N'Queued'),
	[STARTED_DT]                             datetime NULL,
	[COMPLETED_DT]                           datetime NULL,
	[LAST_ERROR]                             nvarchar(2000) NULL,
	[LOCK_TOKEN]                             uniqueidentifier NULL,
	[LOCKED_UNTIL_DT]                        datetime NULL,
	[CONCURRENCY_CONTROL_NUMBER]             bigint NOT NULL CONSTRAINT [PRCMPX_CONCURRENCY_DEF] DEFAULT (1),
	[APP_CREATE_TIMESTAMP]                   datetime NOT NULL CONSTRAINT [PRCMPX_APP_CREATE_DT_DEF] DEFAULT (GETUTCDATE()),
	[APP_CREATE_USERID]                      nvarchar(30) NOT NULL CONSTRAINT [PRCMPX_APP_CREATE_USER_DEF] DEFAULT (USER_NAME()),
	[APP_CREATE_USER_GUID]                   uniqueidentifier NULL,
	[APP_CREATE_USER_DIRECTORY]              nvarchar(30) NOT NULL CONSTRAINT [PRCMPX_APP_CREATE_DIR_DEF] DEFAULT (USER_NAME()),
	[APP_LAST_UPDATE_TIMESTAMP]              datetime NOT NULL CONSTRAINT [PRCMPX_APP_UPDATE_DT_DEF] DEFAULT (GETUTCDATE()),
	[APP_LAST_UPDATE_USERID]                 nvarchar(30) NOT NULL CONSTRAINT [PRCMPX_APP_UPDATE_USER_DEF] DEFAULT (USER_NAME()),
	[APP_LAST_UPDATE_USER_GUID]              uniqueidentifier NULL,
	[APP_LAST_UPDATE_USER_DIRECTORY]         nvarchar(30) NOT NULL CONSTRAINT [PRCMPX_APP_UPDATE_DIR_DEF] DEFAULT (USER_NAME()),
	[DB_CREATE_TIMESTAMP]                    datetime NOT NULL CONSTRAINT [PRCMPX_DB_CREATE_DT_DEF] DEFAULT (GETUTCDATE()),
	[DB_CREATE_USERID]                       nvarchar(30) NOT NULL CONSTRAINT [PRCMPX_DB_CREATE_USER_DEF] DEFAULT (USER_NAME()),
	[DB_LAST_UPDATE_TIMESTAMP]               datetime NOT NULL CONSTRAINT [PRCMPX_DB_UPDATE_DT_DEF] DEFAULT (GETUTCDATE()),
	[DB_LAST_UPDATE_USERID]                  nvarchar(30) NOT NULL CONSTRAINT [PRCMPX_DB_UPDATE_USER_DEF] DEFAULT (USER_NAME()),
	CONSTRAINT [PRCMPX_PK] PRIMARY KEY CLUSTERED ([SCAN_ID]),
	CONSTRAINT [PRCMPX_EXECUTION_ID_UK] UNIQUE ([EXECUTION_ID]),
	CONSTRAINT [PRCMPX_STATUS_FK] FOREIGN KEY ([STATUS]) REFERENCES [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE] ([STATUS_CODE])
) ON [PRIMARY]
GO
CREATE NONCLUSTERED INDEX PRCMPX_STATUS_IDX ON dbo.PIMS_PROPERTY_COMPARISON_EXECUTION (STATUS);
GO

EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'One row represents an overall property comparison execution.', 
        @level0type = N'Schema', @level0name = N'dbo',
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Sequence-generated identifier for the execution.', 
        @level0type = N'Schema', @level0name = N'dbo', 
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION', 
        @level2type = N'Column', @level2name = N'SCAN_ID';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Unique execution identifier supplied by the scheduler.', 
        @level0type = N'Schema', @level0name = N'dbo', 
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION', 
        @level2type = N'Column', @level2name = N'EXECUTION_ID';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Execution status: Queued, Processing, Completed, CompletedWithErrors or Failed. Defaults to Queued.', 
        @level0type = N'Schema', @level0name = N'dbo', 
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION', 
        @level2type = N'Column', @level2name = N'STATUS';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Time a worker first started the execution.', 
        @level0type = N'Schema', @level0name = N'dbo',
         @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION', 
         @level2type = N'Column', @level2name = N'STARTED_DT';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Time the execution reached a final status.', 
        @level0type = N'Schema', @level0name = N'dbo', 
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION', 
        @level2type = N'Column', @level2name = N'COMPLETED_DT';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Most recent execution-level error.', 
        @level0type = N'Schema', @level0name = N'dbo', 
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION', 
        @level2type = N'Column', @level2name = N'LAST_ERROR';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Identifies the worker currently owning the execution.', 
        @level0type = N'Schema', @level0name = N'dbo', 
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION', 
        @level2type = N'Column', @level2name = N'LOCK_TOKEN';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Time the worker ownership expires unless renewed.', 
        @level0type = N'Schema', @level0name = N'dbo', 
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION', 
        @level2type = N'Column', @level2name = N'LOCKED_UNTIL_DT';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
-- Concurrency and audit column descriptions for PIMS_PROPERTY_COMPARISON_EXECUTION.

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Application code is responsible for retrieving the row and then incrementing the value of the CONCURRENCY_CONTROL_NUMBER column',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'CONCURRENCY_CONTROL_NUMBER'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the user created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'APP_CREATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'APP_CREATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'GUID of the user that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'APP_CREATE_USER_GUID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'User directory of the user that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'APP_CREATE_USER_DIRECTORY'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was updated by the user.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'APP_LAST_UPDATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user that updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'APP_LAST_UPDATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'GUID of the user that updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'APP_LAST_UPDATE_USER_GUID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'User directory of the user that updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'APP_LAST_UPDATE_USER_DIRECTORY'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was created.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'DB_CREATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user or proxy account that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'DB_CREATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was created or last updated.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'DB_LAST_UPDATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user or proxy account that created or last updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION',
	@level2type = N'Column', @level2name = N'DB_LAST_UPDATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Create table dbo.PIMS_PROPERTY_COMPARISON_JOB_STATUS'
GO
CREATE TABLE [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS]  ( 
	[WORK_ITEM_ID]                           bigint NOT NULL CONSTRAINT [PRCMPJ_WORK_ITEM_ID_DEF] DEFAULT (NEXT VALUE FOR [dbo].[PIMS_PROPERTY_COMPARISON_WORK_ITEM_ID_SEQ]),
	[SCAN_ID]                                bigint NOT NULL,
	[PIMS_PROPERTY_ID]                       bigint NOT NULL,
	[STATUS]                                 nvarchar(20) NOT NULL CONSTRAINT [PRCMPJ_STATUS_DEF] DEFAULT (N'Pending'),
	[OUTCOME]                                nvarchar(40) NULL,
	[ATTEMPT_COUNT]                          int NOT NULL CONSTRAINT [PRCMPJ_ATTEMPT_COUNT_DEF] DEFAULT (0),
	[ERROR]                                  nvarchar(2000) NULL,
	[CONCURRENCY_CONTROL_NUMBER]             bigint NOT NULL CONSTRAINT [PRCMPJ_CONCURRENCY_DEF] DEFAULT (1),
	[APP_CREATE_TIMESTAMP]                   datetime NOT NULL CONSTRAINT [PRCMPJ_APP_CREATE_DT_DEF] DEFAULT (GETUTCDATE()),
	[APP_CREATE_USERID]                      nvarchar(30) NOT NULL CONSTRAINT [PRCMPJ_APP_CREATE_USER_DEF] DEFAULT (USER_NAME()),
	[APP_CREATE_USER_GUID]                   uniqueidentifier NULL,
	[APP_CREATE_USER_DIRECTORY]              nvarchar(30) NOT NULL CONSTRAINT [PRCMPJ_APP_CREATE_DIR_DEF] DEFAULT (USER_NAME()),
	[APP_LAST_UPDATE_TIMESTAMP]              datetime NOT NULL CONSTRAINT [PRCMPJ_APP_UPDATE_DT_DEF] DEFAULT (GETUTCDATE()),
	[APP_LAST_UPDATE_USERID]                 nvarchar(30) NOT NULL CONSTRAINT [PRCMPJ_APP_UPDATE_USER_DEF] DEFAULT (USER_NAME()),
	[APP_LAST_UPDATE_USER_GUID]              uniqueidentifier NULL,
	[APP_LAST_UPDATE_USER_DIRECTORY]         nvarchar(30) NOT NULL CONSTRAINT [PRCMPJ_APP_UPDATE_DIR_DEF] DEFAULT (USER_NAME()),
	[DB_CREATE_TIMESTAMP]                    datetime NOT NULL CONSTRAINT [PRCMPJ_DB_CREATE_DT_DEF] DEFAULT (GETUTCDATE()),
	[DB_CREATE_USERID]                       nvarchar(30) NOT NULL CONSTRAINT [PRCMPJ_DB_CREATE_USER_DEF] DEFAULT (USER_NAME()),
	[DB_LAST_UPDATE_TIMESTAMP]               datetime NOT NULL CONSTRAINT [PRCMPJ_DB_UPDATE_DT_DEF] DEFAULT (GETUTCDATE()),
	[DB_LAST_UPDATE_USERID]                  nvarchar(30) NOT NULL CONSTRAINT [PRCMPJ_DB_UPDATE_USER_DEF] DEFAULT (USER_NAME()),
	CONSTRAINT [PRCMPJ_PK] PRIMARY KEY CLUSTERED ([WORK_ITEM_ID]),
	CONSTRAINT [PRCMPJ_SCAN_PROPERTY_UK] UNIQUE ([SCAN_ID], [PIMS_PROPERTY_ID]),
	CONSTRAINT [PRCMPJ_STATUS_OUTCOME_CK] CHECK (
		([STATUS] IN (N'Pending', N'RetryPending', N'Failed') AND [OUTCOME] IS NULL)
		OR ([STATUS] = N'Completed' AND [OUTCOME] IS NOT NULL AND [OUTCOME] IN
			(N'NoChange', N'Updated', N'UpdatedManualKept', N'ManualDiffers'))
		OR ([STATUS] = N'Skipped' AND [OUTCOME] IS NOT NULL AND [OUTCOME] IN
			(N'NotFoundInPmbc', N'NewerThanPmbcCopy'))
	),
	CONSTRAINT [PRCMPJ_SCAN_FK] FOREIGN KEY ([SCAN_ID]) REFERENCES [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION] ([SCAN_ID]),
	CONSTRAINT [PRCMPJ_STATUS_FK] FOREIGN KEY ([STATUS]) REFERENCES [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE] ([STATUS_CODE]),
	CONSTRAINT [PRCMPJ_OUTCOME_FK] FOREIGN KEY ([OUTCOME]) REFERENCES [dbo].[PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE] ([OUTCOME_CODE]),
	CONSTRAINT [PRCMPJ_PROPERTY_FK] FOREIGN KEY ([PIMS_PROPERTY_ID]) REFERENCES [dbo].[PIMS_PROPERTY] ([PROPERTY_ID])
) ON [PRIMARY]
GO
CREATE NONCLUSTERED INDEX PRCMPJ_SCAN_STATUS_IDX ON dbo.PIMS_PROPERTY_COMPARISON_JOB_STATUS (SCAN_ID, STATUS);
GO
EXECUTE sp_addextendedproperty
   @name = N'MS_Description', @value = N'One row represents a property comparison job status for a work item.',
   @level0type = N'Schema', @level0name = N'dbo',
   @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS';
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Sequence-generated identifier for the work item.', @level0type = N'Schema', @level0name = N'dbo', @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS', @level2type = N'Column', @level2name = N'WORK_ITEM_ID';


GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Execution containing this work item; an unfinished item may be reused across executions.', 
        @level0type = N'Schema', @level0name = N'dbo',
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS', 
        @level2type = N'Column', @level2name = N'SCAN_ID';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Property being compared. The combination of SCAN_ID and PIMS_PROPERTY_ID is unique.', 
        @level0type = N'Schema', @level0name = N'dbo',
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS', 
        @level2type = N'Column', @level2name = N'PIMS_PROPERTY_ID';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Current work-item status. Pending, RetryPending and Failed require a null outcome. Completed and Skipped require an outcome valid for that status.', 
        @level0type = N'Schema', @level0name = N'dbo', 
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS', 
        @level2type = N'Column', @level2name = N'STATUS';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Latest comparison outcome. Completed permits NoChange, Updated, UpdatedManualKept or ManualDiffers. Skipped permits NotFoundInPmbc or NewerThanPmbcCopy. Update STATUS and OUTCOME together.', 
        @level0type = N'Schema', @level0name = N'dbo', 
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS', 
        @level2type = N'Column', @level2name = N'OUTCOME';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Number of recorded processing attempts; defaults to zero.', 
        @level0type = N'Schema', @level0name = N'dbo', 
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS', 
        @level2type = N'Column', @level2name = N'ATTEMPT_COUNT';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Most recent failure details.', 
        @level0type = N'Schema', @level0name = N'dbo', 
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS', 
        @level2type = N'Column', @level2name = N'ERROR';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


-- Concurrency and audit column descriptions for PIMS_PROPERTY_COMPARISON_JOB_STATUS.

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Application code is responsible for retrieving the row and then incrementing the value of the CONCURRENCY_CONTROL_NUMBER column',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'CONCURRENCY_CONTROL_NUMBER'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the user created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'APP_CREATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'APP_CREATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'GUID of the user that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'APP_CREATE_USER_GUID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'User directory of the user that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'APP_CREATE_USER_DIRECTORY'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was updated by the user.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'APP_LAST_UPDATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user that updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'APP_LAST_UPDATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'GUID of the user that updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'APP_LAST_UPDATE_USER_GUID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'User directory of the user that updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'APP_LAST_UPDATE_USER_DIRECTORY'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was created.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'DB_CREATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user or proxy account that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'DB_CREATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was created or last updated.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'DB_LAST_UPDATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user or proxy account that created or last updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS',
	@level2type = N'Column', @level2name = N'DB_LAST_UPDATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Create table dbo.PIMS_PROPERTY_PARCEL_SNAPSHOT'
GO
CREATE TABLE [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT]  ( 
	[PROPERTY_BOUNDARY_SNAPSHOT_ID]          bigint NOT NULL CONSTRAINT [PRPSNP_ID_DEF] DEFAULT (NEXT VALUE FOR [dbo].[PIMS_PROPERTY_BOUNDARY_SNAPSHOT_ID_SEQ]),
	[PIMS_PROPERTY_ID]                       bigint NOT NULL,
	[BOUNDARY]                               geometry NULL,
	[LEGAL_DESCRIPTION]                      nvarchar(2000) NULL,
	[SURVEY_PLAN_NUMBER]                     nvarchar(250) NULL,
	[IS_BCTFA_OWNED]                         bit NULL,
	[IS_LEGAL_DESCRIPTION_MANUAL]            bit NOT NULL CONSTRAINT [PRPSNP_MANUAL_DEF] DEFAULT (0),
	[LEGAL_DESCRIPTION_UPDATED_DT]           datetime NULL,
	[LEGAL_DESCRIPTION_UPDATED_USERID]       nvarchar(30) NULL,
	[SOURCE_UPDATED_DT]                      datetime NULL,
	[EFFECTIVE_DT]                           datetime NOT NULL,
	[EXPIRY_DT]                              datetime NULL,
	[CONCURRENCY_CONTROL_NUMBER]             bigint NOT NULL CONSTRAINT [PRPSNP_CONCURRENCY_DEF] DEFAULT (1),
	[APP_CREATE_TIMESTAMP]                   datetime NOT NULL CONSTRAINT [PRPSNP_APP_CREATE_DT_DEF] DEFAULT (GETUTCDATE()),
	[APP_CREATE_USERID]                      nvarchar(30) NOT NULL CONSTRAINT [PRPSNP_APP_CREATE_USER_DEF] DEFAULT (USER_NAME()),
	[APP_CREATE_USER_GUID]                   uniqueidentifier NULL,
	[APP_CREATE_USER_DIRECTORY]              nvarchar(30) NOT NULL CONSTRAINT [PRPSNP_APP_CREATE_DIR_DEF] DEFAULT (USER_NAME()),
	[APP_LAST_UPDATE_TIMESTAMP]              datetime NOT NULL CONSTRAINT [PRPSNP_APP_UPDATE_DT_DEF] DEFAULT (GETUTCDATE()),
	[APP_LAST_UPDATE_USERID]                 nvarchar(30) NOT NULL CONSTRAINT [PRPSNP_APP_UPDATE_USER_DEF] DEFAULT (USER_NAME()),
	[APP_LAST_UPDATE_USER_GUID]              uniqueidentifier NULL,
	[APP_LAST_UPDATE_USER_DIRECTORY]         nvarchar(30) NOT NULL CONSTRAINT [PRPSNP_APP_UPDATE_DIR_DEF] DEFAULT (USER_NAME()),
	[DB_CREATE_TIMESTAMP]                    datetime NOT NULL CONSTRAINT [PRPSNP_DB_CREATE_DT_DEF] DEFAULT (GETUTCDATE()),
	[DB_CREATE_USERID]                       nvarchar(30) NOT NULL CONSTRAINT [PRPSNP_DB_CREATE_USER_DEF] DEFAULT (USER_NAME()),
	[DB_LAST_UPDATE_TIMESTAMP]               datetime NOT NULL CONSTRAINT [PRPSNP_DB_UPDATE_DT_DEF] DEFAULT (GETUTCDATE()),
	[DB_LAST_UPDATE_USERID]                  nvarchar(30) NOT NULL CONSTRAINT [PRPSNP_DB_UPDATE_USER_DEF] DEFAULT (USER_NAME()),
	CONSTRAINT [PRPSNP_PK] PRIMARY KEY CLUSTERED ([PROPERTY_BOUNDARY_SNAPSHOT_ID]),
	CONSTRAINT [PRPSNP_PROPERTY_FK] FOREIGN KEY ([PIMS_PROPERTY_ID]) REFERENCES [dbo].[PIMS_PROPERTY] ([PROPERTY_ID])
) ON [PRIMARY]
GO
CREATE UNIQUE NONCLUSTERED INDEX PRPSNP_CURRENT_PROPERTY_UK_IDX
    ON dbo.PIMS_PROPERTY_PARCEL_SNAPSHOT (PIMS_PROPERTY_ID)
    WHERE EXPIRY_DT IS NULL;
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'A version of a property''s PMBC parcel data. A row with EXPIRY_DT null is the current snapshot.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Sequence-generated identifier for the snapshot.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'PROPERTY_BOUNDARY_SNAPSHOT_ID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Property associated with this snapshot.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'PIMS_PROPERTY_ID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Parcel boundary.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'BOUNDARY'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Parcel legal description.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'LEGAL_DESCRIPTION'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Survey plan number.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'SURVEY_PLAN_NUMBER'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Whether BCTFA owns the parcel; null means unknown.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'IS_BCTFA_OWNED'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Whether a user entered the legal description; defaults to false.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'IS_LEGAL_DESCRIPTION_MANUAL'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'UTC time of the manual legal description edit.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'LEGAL_DESCRIPTION_UPDATED_DT'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'User who made the manual legal description edit.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'LEGAL_DESCRIPTION_UPDATED_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'UTC time PMBC data was last applied to this property''s snapshot; null until PMBC data is applied.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'SOURCE_UPDATED_DT'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'UTC time this snapshot version was recorded.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'EFFECTIVE_DT'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'UTC time this snapshot was superseded. Null identifies the current snapshot; at most one is permitted per property.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'EXPIRY_DT'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

-- Concurrency and audit column descriptions for PIMS_PROPERTY_PARCEL_SNAPSHOT.

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Application code is responsible for retrieving the row and then incrementing the value of the CONCURRENCY_CONTROL_NUMBER column',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'CONCURRENCY_CONTROL_NUMBER'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the user created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'APP_CREATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'APP_CREATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'GUID of the user that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'APP_CREATE_USER_GUID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'User directory of the user that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'APP_CREATE_USER_DIRECTORY'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was updated by the user.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'APP_LAST_UPDATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user that updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'APP_LAST_UPDATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'GUID of the user that updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'APP_LAST_UPDATE_USER_GUID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'User directory of the user that updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'APP_LAST_UPDATE_USER_DIRECTORY'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was created.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'DB_CREATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user or proxy account that created the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'DB_CREATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The date and time the record was created or last updated.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'DB_LAST_UPDATE_TIMESTAMP'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'The user or proxy account that created or last updated the record.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'DB_LAST_UPDATE_USERID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO
