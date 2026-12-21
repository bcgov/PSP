SET XACT_ABORT ON;
GO
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
GO
BEGIN TRANSACTION;
GO
IF @@ERROR <> 0 SET NOEXEC ON;
GO

-- Create sequence dbo.PIMS_PROPERTY_COMPARISON_EXECUTION_ID_SEQ
PRINT N'Create sequence dbo.PIMS_PROPERTY_COMPARISON_EXECUTION_ID_SEQ'
GO
CREATE SEQUENCE [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_ID_SEQ]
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

-- Create sequence dbo.PIMS_PROPERTY_COMPARISON_JOB_STATUS_ID_SEQ
PRINT N'Create sequence dbo.PIMS_PROPERTY_COMPARISON_JOB_STATUS_ID_SEQ'
GO
CREATE SEQUENCE [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_ID_SEQ]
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

-- Create sequence dbo.PIMS_PROPERTY_PARCEL_SNAPSHOT_ID_SEQ
PRINT N'Create sequence dbo.PIMS_PROPERTY_PARCEL_SNAPSHOT_ID_SEQ'
GO
CREATE SEQUENCE [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT_ID_SEQ]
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
	[PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE]                            nvarchar(30) NOT NULL,
	[DESCRIPTION]                            nvarchar(200) NOT NULL,
	[IS_DISABLED]                            bit NOT NULL CONSTRAINT [PRCXST_DISABLED_DEF] DEFAULT (CONVERT([bit], (0))),
	[DISPLAY_ORDER]                          int NULL,
	[CONCURRENCY_CONTROL_NUMBER]             bigint NOT NULL CONSTRAINT [PRCXST_CONCURRENCY_DEF] DEFAULT ((1)),
	[DB_CREATE_TIMESTAMP]                    datetime NOT NULL CONSTRAINT [PRCXST_CREATE_DT_DEF] DEFAULT (getutcdate()),
	[DB_CREATE_USERID]                       nvarchar(30) NOT NULL CONSTRAINT [PRCXST_CREATE_USER_DEF] DEFAULT (user_name()),
	[DB_LAST_UPDATE_TIMESTAMP]               datetime NOT NULL CONSTRAINT [PRCXST_UPDATE_DT_DEF] DEFAULT (getutcdate()),
	[DB_LAST_UPDATE_USERID]                  nvarchar(30) NOT NULL CONSTRAINT [PRCXST_UPDATE_USER_DEF] DEFAULT (user_name()),
	CONSTRAINT [PRCXST_PK] PRIMARY KEY CLUSTERED ([PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE])
) ON [PRIMARY]
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO
-- Descriptions for PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE.

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Code identifying the execution status.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE'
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

PRINT N'Create table dbo.PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE'
GO
CREATE TABLE [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE] (
	[PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE]                            nvarchar(20) NOT NULL,
	[DESCRIPTION]                            nvarchar(200) NOT NULL,
	[IS_DISABLED]                            bit NOT NULL CONSTRAINT [PRCJST_DISABLED_DEF] DEFAULT (CONVERT([bit], (0))),
	[DISPLAY_ORDER]                          int NULL,
	[CONCURRENCY_CONTROL_NUMBER]             bigint NOT NULL CONSTRAINT [PRCJST_CONCURRENCY_DEF] DEFAULT ((1)),
	[DB_CREATE_TIMESTAMP]                    datetime NOT NULL CONSTRAINT [PRCJST_CREATE_DT_DEF] DEFAULT (getutcdate()),
	[DB_CREATE_USERID]                       nvarchar(30) NOT NULL CONSTRAINT [PRCJST_CREATE_USER_DEF] DEFAULT (user_name()),
	[DB_LAST_UPDATE_TIMESTAMP]               datetime NOT NULL CONSTRAINT [PRCJST_UPDATE_DT_DEF] DEFAULT (getutcdate()),
	[DB_LAST_UPDATE_USERID]                  nvarchar(30) NOT NULL CONSTRAINT [PRCJST_UPDATE_USER_DEF] DEFAULT (user_name()),
	CONSTRAINT [PRCJST_PK] PRIMARY KEY CLUSTERED ([PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE])
) ON [PRIMARY]
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO
-- Descriptions for PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE.

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Code identifying the work-item status.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE',
	@level2type = N'Column', @level2name = N'PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE'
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

-- Create the lookup of possible comparison outcomes.
PRINT N'Create table dbo.PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE'
GO
CREATE TABLE [dbo].[PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE] (
	[PROPERTY_COMPARISON_OUTCOME_TYPE_CODE]                           nvarchar(40) NOT NULL,
	[DESCRIPTION]                            nvarchar(200) NOT NULL,
	[IS_DISABLED]                            bit NOT NULL CONSTRAINT [PRCOUT_DISABLED_DEF] DEFAULT (CONVERT([bit], (0))),
	[DISPLAY_ORDER]                          int NULL,
	[CONCURRENCY_CONTROL_NUMBER]             bigint NOT NULL CONSTRAINT [PRCOUT_CONCURRENCY_DEF] DEFAULT ((1)),
	[DB_CREATE_TIMESTAMP]                    datetime NOT NULL CONSTRAINT [PRCOUT_CREATE_DT_DEF] DEFAULT (getutcdate()),
	[DB_CREATE_USERID]                       nvarchar(30) NOT NULL CONSTRAINT [PRCOUT_CREATE_USER_DEF] DEFAULT (user_name()),
	[DB_LAST_UPDATE_TIMESTAMP]               datetime NOT NULL CONSTRAINT [PRCOUT_UPDATE_DT_DEF] DEFAULT (getutcdate()),
	[DB_LAST_UPDATE_USERID]                  nvarchar(30) NOT NULL CONSTRAINT [PRCOUT_UPDATE_USER_DEF] DEFAULT (user_name()),
	CONSTRAINT [PRCOUT_PK] PRIMARY KEY CLUSTERED ([PROPERTY_COMPARISON_OUTCOME_TYPE_CODE])
) ON [PRIMARY]
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO
-- Descriptions for PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE.

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Code identifying the comparison outcome.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE',
	@level2type = N'Column', @level2name = N'PROPERTY_COMPARISON_OUTCOME_TYPE_CODE'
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

PRINT N'Create table dbo.PIMS_PROPERTY_COMPARISON_EXECUTION'
GO
CREATE TABLE [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION]  ( 
	[PROPERTY_COMPARISON_EXECUTION_ID]                                bigint NOT NULL CONSTRAINT [PRCMPX_SCAN_ID_DEF] DEFAULT (NEXT VALUE FOR [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_ID_SEQ]),
	[EXECUTION_GUID]                           uniqueidentifier NOT NULL,
	[STATUS]                                 nvarchar(30) NOT NULL CONSTRAINT [PRCMPX_STATUS_DEF] DEFAULT (N'Queued'),
	[STARTED_DT]                             datetime NULL,
	[COMPLETED_DT]                           datetime NULL,
	[LAST_ERROR]                             nvarchar(2000) NULL,
	[LOCK_TOKEN_GUID]                             uniqueidentifier NULL,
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
	CONSTRAINT [PRCMPX_PK] PRIMARY KEY CLUSTERED ([PROPERTY_COMPARISON_EXECUTION_ID]),
	CONSTRAINT [PRCMPX_EXECUTION_GUID_UK] UNIQUE ([EXECUTION_GUID]),
	CONSTRAINT [PRCMPX_STATUS_FK] FOREIGN KEY ([STATUS]) REFERENCES [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE] ([PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE])
) ON [PRIMARY]
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO
CREATE NONCLUSTERED INDEX PRCMPX_STATUS_IDX ON dbo.PIMS_PROPERTY_COMPARISON_EXECUTION (STATUS);
GO
IF @@ERROR <> 0 SET NOEXEC ON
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
        @level2type = N'Column', @level2name = N'PROPERTY_COMPARISON_EXECUTION_ID';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Unique execution identifier supplied by the scheduler.', 
        @level0type = N'Schema', @level0name = N'dbo', 
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_EXECUTION', 
        @level2type = N'Column', @level2name = N'EXECUTION_GUID';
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
        @level2type = N'Column', @level2name = N'LOCK_TOKEN_GUID';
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
	[PROPERTY_COMPARISON_JOB_STATUS_ID]                           bigint NOT NULL CONSTRAINT [PRCMPJ_WORK_ITEM_ID_DEF] DEFAULT (NEXT VALUE FOR [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_ID_SEQ]),
	[PROPERTY_COMPARISON_EXECUTION_ID]                                bigint NOT NULL,
	[PROPERTY_ID]                       bigint NOT NULL,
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
	CONSTRAINT [PRCMPJ_PK] PRIMARY KEY CLUSTERED ([PROPERTY_COMPARISON_JOB_STATUS_ID]),
	CONSTRAINT [PRCMPJ_SCAN_PROPERTY_UK] UNIQUE ([PROPERTY_COMPARISON_EXECUTION_ID], [PROPERTY_ID]),
	CONSTRAINT [PRCMPJ_STATUS_OUTCOME_TCC] CHECK (
		([STATUS] IN (N'Pending', N'RetryPending', N'Failed') AND [OUTCOME] IS NULL)
		OR ([STATUS] = N'Completed' AND [OUTCOME] IS NOT NULL AND [OUTCOME] IN
			(N'NoChange', N'Updated', N'UpdatedManualKept', N'ManualDiffers'))
		OR ([STATUS] = N'Skipped' AND [OUTCOME] IS NOT NULL AND [OUTCOME] IN
			(N'NotFoundInPmbc', N'NewerThanPmbcCopy'))
	),
	CONSTRAINT [PRCMPJ_SCAN_FK] FOREIGN KEY ([PROPERTY_COMPARISON_EXECUTION_ID]) REFERENCES [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION] ([PROPERTY_COMPARISON_EXECUTION_ID]),
	CONSTRAINT [PRCMPJ_STATUS_FK] FOREIGN KEY ([STATUS]) REFERENCES [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE] ([PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE]),
	CONSTRAINT [PRCMPJ_OUTCOME_FK] FOREIGN KEY ([OUTCOME]) REFERENCES [dbo].[PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE] ([PROPERTY_COMPARISON_OUTCOME_TYPE_CODE]),
	CONSTRAINT [PRCMPJ_PROPERTY_FK] FOREIGN KEY ([PROPERTY_ID]) REFERENCES [dbo].[PIMS_PROPERTY] ([PROPERTY_ID])
) ON [PRIMARY]
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO
CREATE NONCLUSTERED INDEX PRCMPJ_SCAN_STATUS_IDX ON dbo.PIMS_PROPERTY_COMPARISON_JOB_STATUS (PROPERTY_COMPARISON_EXECUTION_ID, STATUS);
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO
CREATE NONCLUSTERED INDEX PRCMPJ_PROPERTY_ID_IDX ON dbo.PIMS_PROPERTY_COMPARISON_JOB_STATUS (PROPERTY_ID);
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

CREATE NONCLUSTERED INDEX PRCMPJ_OUTCOME_IDX ON dbo.PIMS_PROPERTY_COMPARISON_JOB_STATUS (OUTCOME);
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXECUTE sp_addextendedproperty
   @name = N'MS_Description', @value = N'One row represents a property comparison job status for a work item.',
   @level0type = N'Schema', @level0name = N'dbo',
   @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS';
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Sequence-generated identifier for the work item.', @level0type = N'Schema', @level0name = N'dbo', @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS', @level2type = N'Column', @level2name = N'PROPERTY_COMPARISON_JOB_STATUS_ID';


GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Execution containing this work item; an unfinished item may be reused across executions.', 
        @level0type = N'Schema', @level0name = N'dbo',
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS', 
        @level2type = N'Column', @level2name = N'PROPERTY_COMPARISON_EXECUTION_ID';
GO
IF @@ERROR <> 0
    SET NOEXEC ON;


GO
EXECUTE sp_addextendedproperty @name = N'MS_Description', @value = N'Property being compared. The combination of PROPERTY_COMPARISON_EXECUTION_ID and PROPERTY_ID is unique.', 
        @level0type = N'Schema', @level0name = N'dbo',
        @level1type = N'Table', @level1name = N'PIMS_PROPERTY_COMPARISON_JOB_STATUS', 
        @level2type = N'Column', @level2name = N'PROPERTY_ID';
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
	[PROPERTY_PARCEL_SNAPSHOT_ID]          bigint NOT NULL CONSTRAINT [PRPSNP_ID_DEF] DEFAULT (NEXT VALUE FOR [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT_ID_SEQ]),
	[PROPERTY_ID]                       bigint NOT NULL,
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
	CONSTRAINT [PRPSNP_PK] PRIMARY KEY CLUSTERED ([PROPERTY_PARCEL_SNAPSHOT_ID]),
	CONSTRAINT [PRPSNP_PROPERTY_FK] FOREIGN KEY ([PROPERTY_ID]) REFERENCES [dbo].[PIMS_PROPERTY] ([PROPERTY_ID])
) ON [PRIMARY]
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO
-- Ensure a snapshot cannot expire before it becomes effective.
PRINT N'Create check constraint dbo.PRPSNP_EFFECTIVE_EXPIRY_DT_TCC'
GO
ALTER TABLE [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT]
	ADD CONSTRAINT [PRPSNP_EFFECTIVE_EXPIRY_DT_TCC]
	CHECK ([EXPIRY_DT] IS NULL OR [EXPIRY_DT] >= [EFFECTIVE_DT])
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Create index dbo.PRPSNP_PROPERTY_EFFECTIVE_IDX'
GO
CREATE NONCLUSTERED INDEX [PRPSNP_PROPERTY_EFFECTIVE_IDX]
    ON [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT] ([PROPERTY_ID], [EFFECTIVE_DT])
    INCLUDE ([EXPIRY_DT])
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Create unique index for current property snapshots PRPSNP_CURRENT_PROPERTY_UK_IDX.'
CREATE UNIQUE NONCLUSTERED INDEX PRPSNP_CURRENT_PROPERTY_UK_IDX
    ON dbo.PIMS_PROPERTY_PARCEL_SNAPSHOT (PROPERTY_ID)
    WHERE EXPIRY_DT IS NULL;
GO
IF @@ERROR <> 0 SET NOEXEC ON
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
	@level2type = N'Column', @level2name = N'PROPERTY_PARCEL_SNAPSHOT_ID'
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

EXEC sp_addextendedproperty
	@name = N'MS_Description', @value = N'Property associated with this snapshot.',
	@level0type = N'Schema', @level0name = N'dbo',
	@level1type = N'Table', @level1name = N'PIMS_PROPERTY_PARCEL_SNAPSHOT',
	@level2type = N'Column', @level2name = N'PROPERTY_ID'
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

-- History for PIMS_PROPERTY_COMPARISON_EXECUTION.
PRINT N'Create sequence for PIMS_PROPERTY_COMPARISON_EXECUTION_HIST.';
GO
CREATE SEQUENCE [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_H_ID_SEQ] AS bigint START WITH 1 INCREMENT BY 1 MINVALUE 1 NO CYCLE CACHE 50
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO
PRINT N'Create table dbo.PIMS_PROPERTY_COMPARISON_EXECUTION_HIST ';
GO
CREATE TABLE [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_HIST] (
    [_PROPERTY_COMPARISON_EXECUTION_HIST_ID] bigint NOT NULL DEFAULT (NEXT VALUE FOR [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_H_ID_SEQ]),
    [EFFECTIVE_DATE_HIST] datetime NOT NULL DEFAULT (GETUTCDATE()),
    [END_DATE_HIST] datetime NULL,
    [PROPERTY_COMPARISON_EXECUTION_ID] bigint NOT NULL,
    [EXECUTION_GUID] uniqueidentifier NOT NULL,
    [STATUS] nvarchar(30) NOT NULL,
    [STARTED_DT] datetime NULL,
    [COMPLETED_DT] datetime NULL,
    [LAST_ERROR] nvarchar(2000) NULL,
    [LOCK_TOKEN_GUID] uniqueidentifier NULL,
    [LOCKED_UNTIL_DT] datetime NULL,
    [CONCURRENCY_CONTROL_NUMBER] bigint NOT NULL,
    [APP_CREATE_TIMESTAMP] datetime NOT NULL,
    [APP_CREATE_USERID] nvarchar(30) NOT NULL,
    [APP_CREATE_USER_GUID] uniqueidentifier NULL,
    [APP_CREATE_USER_DIRECTORY] nvarchar(30) NOT NULL,
    [APP_LAST_UPDATE_TIMESTAMP] datetime NOT NULL,
    [APP_LAST_UPDATE_USERID] nvarchar(30) NOT NULL,
    [APP_LAST_UPDATE_USER_GUID] uniqueidentifier NULL,
    [APP_LAST_UPDATE_USER_DIRECTORY] nvarchar(30) NOT NULL,
    [DB_CREATE_TIMESTAMP] datetime NOT NULL,
    [DB_CREATE_USERID] nvarchar(30) NOT NULL,
    [DB_LAST_UPDATE_TIMESTAMP] datetime NOT NULL,
    [DB_LAST_UPDATE_USERID] nvarchar(30) NOT NULL,
    CONSTRAINT [PIMS_PRCMPX_H_PK] PRIMARY KEY CLUSTERED ([_PROPERTY_COMPARISON_EXECUTION_HIST_ID])
)
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Create index dbo.PRCMPX_H_BIZ_END_IDX'
GO
CREATE NONCLUSTERED INDEX [PRCMPX_H_BIZ_END_IDX] ON [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_HIST] ([PROPERTY_COMPARISON_EXECUTION_ID], [END_DATE_HIST])
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Create unique index dbo.PRCMPX_H_OPEN_UK_IDX'
GO
CREATE UNIQUE NONCLUSTERED INDEX [PRCMPX_H_OPEN_UK_IDX] ON [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_HIST] ([PROPERTY_COMPARISON_EXECUTION_ID]) INCLUDE ([END_DATE_HIST]) WHERE [END_DATE_HIST] IS NULL
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

-- History for PIMS_PROPERTY_COMPARISON_JOB_STATUS.
CREATE SEQUENCE [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_H_ID_SEQ] AS bigint START WITH 1 INCREMENT BY 1 MINVALUE 1 NO CYCLE CACHE 50
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO
PRINT N'Create table dbo.PIMS_PROPERTY_COMPARISON_JOB_STATUS_HIST';
CREATE TABLE [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_HIST] (
    [_PROPERTY_COMPARISON_JOB_STATUS_HIST_ID] bigint NOT NULL DEFAULT (NEXT VALUE FOR [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_H_ID_SEQ]),
    [EFFECTIVE_DATE_HIST] datetime NOT NULL DEFAULT (GETUTCDATE()),
    [END_DATE_HIST] datetime NULL,
    [PROPERTY_COMPARISON_JOB_STATUS_ID] bigint NOT NULL,
    [PROPERTY_COMPARISON_EXECUTION_ID] bigint NOT NULL,
    [PROPERTY_ID] bigint NOT NULL,
    [STATUS] nvarchar(20) NOT NULL,
    [OUTCOME] nvarchar(40) NULL,
    [ATTEMPT_COUNT] int NOT NULL,
    [ERROR] nvarchar(2000) NULL,
    [CONCURRENCY_CONTROL_NUMBER] bigint NOT NULL,
    [APP_CREATE_TIMESTAMP] datetime NOT NULL,
    [APP_CREATE_USERID] nvarchar(30) NOT NULL,
    [APP_CREATE_USER_GUID] uniqueidentifier NULL,
    [APP_CREATE_USER_DIRECTORY] nvarchar(30) NOT NULL,
    [APP_LAST_UPDATE_TIMESTAMP] datetime NOT NULL,
    [APP_LAST_UPDATE_USERID] nvarchar(30) NOT NULL,
    [APP_LAST_UPDATE_USER_GUID] uniqueidentifier NULL,
    [APP_LAST_UPDATE_USER_DIRECTORY] nvarchar(30) NOT NULL,
    [DB_CREATE_TIMESTAMP] datetime NOT NULL,
    [DB_CREATE_USERID] nvarchar(30) NOT NULL,
    [DB_LAST_UPDATE_TIMESTAMP] datetime NOT NULL,
    [DB_LAST_UPDATE_USERID] nvarchar(30) NOT NULL,
    CONSTRAINT [PIMS_PRCMPJ_H_PK] PRIMARY KEY CLUSTERED ([_PROPERTY_COMPARISON_JOB_STATUS_HIST_ID])
)
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Create index dbo.PRCMPJ_H_BIZ_END_IDX'
GO
CREATE NONCLUSTERED INDEX [PRCMPJ_H_BIZ_END_IDX] ON [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_HIST] ([PROPERTY_COMPARISON_JOB_STATUS_ID], [END_DATE_HIST])
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Create unique index dbo.PRCMPJ_H_OPEN_UK_IDX'
GO
CREATE UNIQUE NONCLUSTERED INDEX [PRCMPJ_H_OPEN_UK_IDX] ON [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_HIST] ([PROPERTY_COMPARISON_JOB_STATUS_ID]) INCLUDE ([END_DATE_HIST]) WHERE [END_DATE_HIST] IS NULL
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

-- History for PIMS_PROPERTY_PARCEL_SNAPSHOT.
CREATE SEQUENCE [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT_H_ID_SEQ] AS bigint START WITH 1 INCREMENT BY 1 MINVALUE 1 NO CYCLE CACHE 50
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO
PRINT N'Create table dbo.PIMS_PROPERTY_PARCEL_SNAPSHOT_HIST';
CREATE TABLE [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT_HIST] (
    [_PROPERTY_PARCEL_SNAPSHOT_HIST_ID] bigint NOT NULL DEFAULT (NEXT VALUE FOR [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT_H_ID_SEQ]),
    [EFFECTIVE_DATE_HIST] datetime NOT NULL DEFAULT (GETUTCDATE()),
    [END_DATE_HIST] datetime NULL,
    [PROPERTY_PARCEL_SNAPSHOT_ID] bigint NOT NULL,
    [PROPERTY_ID] bigint NOT NULL,
    [BOUNDARY] geometry NULL,
    [LEGAL_DESCRIPTION] nvarchar(2000) NULL,
    [SURVEY_PLAN_NUMBER] nvarchar(250) NULL,
    [IS_BCTFA_OWNED] bit NULL,
    [IS_LEGAL_DESCRIPTION_MANUAL] bit NOT NULL,
    [LEGAL_DESCRIPTION_UPDATED_DT] datetime NULL,
    [LEGAL_DESCRIPTION_UPDATED_USERID] nvarchar(30) NULL,
    [SOURCE_UPDATED_DT] datetime NULL,
    [EFFECTIVE_DT] datetime NOT NULL,
    [EXPIRY_DT] datetime NULL,
    [CONCURRENCY_CONTROL_NUMBER] bigint NOT NULL,
    [APP_CREATE_TIMESTAMP] datetime NOT NULL,
    [APP_CREATE_USERID] nvarchar(30) NOT NULL,
    [APP_CREATE_USER_GUID] uniqueidentifier NULL,
    [APP_CREATE_USER_DIRECTORY] nvarchar(30) NOT NULL,
    [APP_LAST_UPDATE_TIMESTAMP] datetime NOT NULL,
    [APP_LAST_UPDATE_USERID] nvarchar(30) NOT NULL,
    [APP_LAST_UPDATE_USER_GUID] uniqueidentifier NULL,
    [APP_LAST_UPDATE_USER_DIRECTORY] nvarchar(30) NOT NULL,
    [DB_CREATE_TIMESTAMP] datetime NOT NULL,
    [DB_CREATE_USERID] nvarchar(30) NOT NULL,
    [DB_LAST_UPDATE_TIMESTAMP] datetime NOT NULL,
    [DB_LAST_UPDATE_USERID] nvarchar(30) NOT NULL,
    CONSTRAINT [PIMS_PRPSNP_H_PK] PRIMARY KEY CLUSTERED ([_PROPERTY_PARCEL_SNAPSHOT_HIST_ID])
)
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Create index dbo.PRPSNP_H_BIZ_END_IDX'
GO
CREATE NONCLUSTERED INDEX [PRPSNP_H_BIZ_END_IDX] ON [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT_HIST] ([PROPERTY_PARCEL_SNAPSHOT_ID], [END_DATE_HIST])
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Create unique index dbo.PRPSNP_H_OPEN_UK_IDX'
GO
CREATE UNIQUE NONCLUSTERED INDEX [PRPSNP_H_OPEN_UK_IDX] ON [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT_HIST] ([PROPERTY_PARCEL_SNAPSHOT_ID]) INCLUDE ([END_DATE_HIST]) WHERE [END_DATE_HIST] IS NULL
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

-- Maintain audit and concurrency fields for PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE.
PRINT N'Maintain audit and concurrency fields for PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE.';
GO
CREATE TRIGGER [dbo].[PIMS_PRCXST_I_S_I_TR] ON [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE] INSTEAD OF INSERT AS
SET NOCOUNT ON
BEGIN TRY
  IF NOT EXISTS (SELECT 1 FROM inserted) RETURN;

  INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE] ([PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE], [DESCRIPTION], [IS_DISABLED], [DISPLAY_ORDER], [CONCURRENCY_CONTROL_NUMBER])
  SELECT [PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE], [DESCRIPTION], [IS_DISABLED], [DISPLAY_ORDER], [CONCURRENCY_CONTROL_NUMBER] FROM inserted;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

CREATE TRIGGER [dbo].[PIMS_PRCXST_I_S_U_TR] ON [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE] INSTEAD OF UPDATE AS
SET NOCOUNT ON
BEGIN TRY
  IF NOT EXISTS (SELECT 1 FROM deleted) RETURN;

  -- The primary key may identify rows in WHERE, but must not be assigned in SET.
  IF UPDATE([PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE])
    THROW 50001, 'Changing the primary key of this table is not permitted.', 1;

  IF EXISTS (SELECT 1 FROM inserted i INNER JOIN deleted d ON i.[PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE] = d.[PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE]
             WHERE i.[CONCURRENCY_CONTROL_NUMBER] <> d.[CONCURRENCY_CONTROL_NUMBER] + 1)
    RAISERROR('CONCURRENCY FAILURE.', 16, 1);

  UPDATE target
  SET target.[PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE] = i.[PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE],
      target.[DESCRIPTION] = i.[DESCRIPTION],
      target.[IS_DISABLED] = i.[IS_DISABLED],
      target.[DISPLAY_ORDER] = i.[DISPLAY_ORDER],
      target.[CONCURRENCY_CONTROL_NUMBER] = i.[CONCURRENCY_CONTROL_NUMBER],
      target.[DB_LAST_UPDATE_TIMESTAMP] = GETUTCDATE(),
      target.[DB_LAST_UPDATE_USERID] = USER_NAME()
  FROM [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE] target
  INNER JOIN inserted i ON target.[PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE] = i.[PROPERTY_COMPARISON_EXECUTION_STATUS_TYPE_CODE];
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

-- Maintain audit and concurrency fields for PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE.
PRINT N'Maintain audit and concurrency fields for PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE.';
GO

CREATE TRIGGER [dbo].[PIMS_PRCJST_I_S_I_TR] ON [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE] INSTEAD OF INSERT AS
SET NOCOUNT ON
BEGIN TRY
  IF NOT EXISTS (SELECT 1 FROM inserted) RETURN;

  INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE] ([PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE], [DESCRIPTION], [IS_DISABLED], [DISPLAY_ORDER], [CONCURRENCY_CONTROL_NUMBER])
  SELECT [PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE], [DESCRIPTION], [IS_DISABLED], [DISPLAY_ORDER], [CONCURRENCY_CONTROL_NUMBER] FROM inserted;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

CREATE TRIGGER [dbo].[PIMS_PRCJST_I_S_U_TR] ON [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE] INSTEAD OF UPDATE AS
SET NOCOUNT ON
BEGIN TRY
  IF NOT EXISTS (SELECT 1 FROM deleted) RETURN;

  -- The primary key may identify rows in WHERE, but must not be assigned in SET.
  IF UPDATE([PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE])
    THROW 50001, 'Changing the primary key of this table is not permitted.', 1;

  IF EXISTS (SELECT 1 FROM inserted i INNER JOIN deleted d ON i.[PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE] = d.[PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE]
             WHERE i.[CONCURRENCY_CONTROL_NUMBER] <> d.[CONCURRENCY_CONTROL_NUMBER] + 1)
    RAISERROR('CONCURRENCY FAILURE.', 16, 1);

  UPDATE target
  SET target.[PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE] = i.[PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE],
      target.[DESCRIPTION] = i.[DESCRIPTION],
      target.[IS_DISABLED] = i.[IS_DISABLED],
      target.[DISPLAY_ORDER] = i.[DISPLAY_ORDER],
      target.[CONCURRENCY_CONTROL_NUMBER] = i.[CONCURRENCY_CONTROL_NUMBER],
      target.[DB_LAST_UPDATE_TIMESTAMP] = GETUTCDATE(),
      target.[DB_LAST_UPDATE_USERID] = USER_NAME()
  FROM [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_TYPE] target
  INNER JOIN inserted i ON target.[PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE] = i.[PROPERTY_COMPARISON_JOB_STATUS_TYPE_CODE];
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Maintain audit and concurrency fields for PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE.';
GO
-- Maintain audit and concurrency fields for PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE.
CREATE TRIGGER [dbo].[PIMS_PRCOUT_I_S_I_TR] ON [dbo].[PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE] INSTEAD OF INSERT AS
SET NOCOUNT ON
BEGIN TRY
  IF NOT EXISTS (SELECT 1 FROM inserted) RETURN;

  INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE] ([PROPERTY_COMPARISON_OUTCOME_TYPE_CODE], [DESCRIPTION], [IS_DISABLED], [DISPLAY_ORDER], [CONCURRENCY_CONTROL_NUMBER])
  SELECT [PROPERTY_COMPARISON_OUTCOME_TYPE_CODE], [DESCRIPTION], [IS_DISABLED], [DISPLAY_ORDER], [CONCURRENCY_CONTROL_NUMBER] FROM inserted;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

CREATE TRIGGER [dbo].[PIMS_PRCOUT_I_S_U_TR] ON [dbo].[PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE] INSTEAD OF UPDATE AS
SET NOCOUNT ON
BEGIN TRY
  IF NOT EXISTS (SELECT 1 FROM deleted) RETURN;

  -- The primary key may identify rows in WHERE, but must not be assigned in SET.
  IF UPDATE([PROPERTY_COMPARISON_OUTCOME_TYPE_CODE])
    THROW 50001, 'Changing the primary key of this table is not permitted.', 1;

  IF EXISTS (SELECT 1 FROM inserted i INNER JOIN deleted d ON i.[PROPERTY_COMPARISON_OUTCOME_TYPE_CODE] = d.[PROPERTY_COMPARISON_OUTCOME_TYPE_CODE]
             WHERE i.[CONCURRENCY_CONTROL_NUMBER] <> d.[CONCURRENCY_CONTROL_NUMBER] + 1)
    RAISERROR('CONCURRENCY FAILURE.', 16, 1);

  UPDATE target
  SET target.[PROPERTY_COMPARISON_OUTCOME_TYPE_CODE] = i.[PROPERTY_COMPARISON_OUTCOME_TYPE_CODE],
      target.[DESCRIPTION] = i.[DESCRIPTION],
      target.[IS_DISABLED] = i.[IS_DISABLED],
      target.[DISPLAY_ORDER] = i.[DISPLAY_ORDER],
      target.[CONCURRENCY_CONTROL_NUMBER] = i.[CONCURRENCY_CONTROL_NUMBER],
      target.[DB_LAST_UPDATE_TIMESTAMP] = GETUTCDATE(),
      target.[DB_LAST_UPDATE_USERID] = USER_NAME()
  FROM [dbo].[PIMS_PROPERTY_COMPARISON_OUTCOME_TYPE] target
  INNER JOIN inserted i ON target.[PROPERTY_COMPARISON_OUTCOME_TYPE_CODE] = i.[PROPERTY_COMPARISON_OUTCOME_TYPE_CODE];
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Maintain audit and concurrency fields for PIMS_PROPERTY_COMPARISON_EXECUTION.';
GO
-- Maintain audit and concurrency fields for PIMS_PROPERTY_COMPARISON_EXECUTION.

CREATE TRIGGER [dbo].[PIMS_PRCMPX_I_S_I_TR] ON [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION] INSTEAD OF INSERT AS
SET NOCOUNT ON
BEGIN TRY
  IF NOT EXISTS (SELECT 1 FROM inserted) RETURN;

  INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION] ([PROPERTY_COMPARISON_EXECUTION_ID], [EXECUTION_GUID], [STATUS], [STARTED_DT], [COMPLETED_DT], [LAST_ERROR], [LOCK_TOKEN_GUID], [LOCKED_UNTIL_DT], [CONCURRENCY_CONTROL_NUMBER], [APP_CREATE_TIMESTAMP], [APP_CREATE_USERID], [APP_CREATE_USER_GUID], [APP_CREATE_USER_DIRECTORY], [APP_LAST_UPDATE_TIMESTAMP], [APP_LAST_UPDATE_USERID], [APP_LAST_UPDATE_USER_GUID], [APP_LAST_UPDATE_USER_DIRECTORY])
  SELECT [PROPERTY_COMPARISON_EXECUTION_ID], [EXECUTION_GUID], [STATUS], [STARTED_DT], [COMPLETED_DT], [LAST_ERROR], [LOCK_TOKEN_GUID], [LOCKED_UNTIL_DT], [CONCURRENCY_CONTROL_NUMBER], [APP_CREATE_TIMESTAMP], [APP_CREATE_USERID], [APP_CREATE_USER_GUID], [APP_CREATE_USER_DIRECTORY], [APP_LAST_UPDATE_TIMESTAMP], [APP_LAST_UPDATE_USERID], [APP_LAST_UPDATE_USER_GUID], [APP_LAST_UPDATE_USER_DIRECTORY] FROM inserted;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

CREATE TRIGGER [dbo].[PIMS_PRCMPX_I_S_U_TR] ON [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION] INSTEAD OF UPDATE AS
SET NOCOUNT ON
BEGIN TRY
  IF NOT EXISTS (SELECT 1 FROM deleted) RETURN;

  -- The primary key may identify rows in WHERE, but must not be assigned in SET.
  IF UPDATE([PROPERTY_COMPARISON_EXECUTION_ID])
    THROW 50001, 'Changing the primary key of this table is not permitted.', 1;

  IF EXISTS (SELECT 1 FROM inserted i INNER JOIN deleted d ON i.[PROPERTY_COMPARISON_EXECUTION_ID] = d.[PROPERTY_COMPARISON_EXECUTION_ID]
             WHERE i.[CONCURRENCY_CONTROL_NUMBER] <> d.[CONCURRENCY_CONTROL_NUMBER] + 1)
    RAISERROR('CONCURRENCY FAILURE.', 16, 1);

  UPDATE target
  SET target.[PROPERTY_COMPARISON_EXECUTION_ID] = i.[PROPERTY_COMPARISON_EXECUTION_ID],
      target.[EXECUTION_GUID] = i.[EXECUTION_GUID],
      target.[STATUS] = i.[STATUS],
      target.[STARTED_DT] = i.[STARTED_DT],
      target.[COMPLETED_DT] = i.[COMPLETED_DT],
      target.[LAST_ERROR] = i.[LAST_ERROR],
      target.[LOCK_TOKEN_GUID] = i.[LOCK_TOKEN_GUID],
      target.[LOCKED_UNTIL_DT] = i.[LOCKED_UNTIL_DT],
      target.[CONCURRENCY_CONTROL_NUMBER] = i.[CONCURRENCY_CONTROL_NUMBER],
      target.[APP_LAST_UPDATE_TIMESTAMP] = i.[APP_LAST_UPDATE_TIMESTAMP],
      target.[APP_LAST_UPDATE_USERID] = i.[APP_LAST_UPDATE_USERID],
      target.[APP_LAST_UPDATE_USER_GUID] = i.[APP_LAST_UPDATE_USER_GUID],
      target.[APP_LAST_UPDATE_USER_DIRECTORY] = i.[APP_LAST_UPDATE_USER_DIRECTORY],
      target.[DB_LAST_UPDATE_TIMESTAMP] = GETUTCDATE(),
      target.[DB_LAST_UPDATE_USERID] = USER_NAME()
  FROM [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION] target
  INNER JOIN inserted i ON target.[PROPERTY_COMPARISON_EXECUTION_ID] = i.[PROPERTY_COMPARISON_EXECUTION_ID];
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

-- Maintain audit and concurrency fields for PIMS_PROPERTY_COMPARISON_JOB_STATUS.
PRINT N'Maintain audit and concurrency fields for PIMS_PROPERTY_COMPARISON_JOB_STATUS.';
GO
CREATE TRIGGER [dbo].[PIMS_PRCMPJ_I_S_I_TR] ON [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS] INSTEAD OF INSERT AS
SET NOCOUNT ON
BEGIN TRY
  IF NOT EXISTS (SELECT 1 FROM inserted) RETURN;

  INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS] ([PROPERTY_COMPARISON_JOB_STATUS_ID], [PROPERTY_COMPARISON_EXECUTION_ID], [PROPERTY_ID], [STATUS], [OUTCOME], [ATTEMPT_COUNT], [ERROR], [CONCURRENCY_CONTROL_NUMBER], [APP_CREATE_TIMESTAMP], [APP_CREATE_USERID], [APP_CREATE_USER_GUID], [APP_CREATE_USER_DIRECTORY], [APP_LAST_UPDATE_TIMESTAMP], [APP_LAST_UPDATE_USERID], [APP_LAST_UPDATE_USER_GUID], [APP_LAST_UPDATE_USER_DIRECTORY])
  SELECT [PROPERTY_COMPARISON_JOB_STATUS_ID], [PROPERTY_COMPARISON_EXECUTION_ID], [PROPERTY_ID], [STATUS], [OUTCOME], [ATTEMPT_COUNT], [ERROR], [CONCURRENCY_CONTROL_NUMBER], [APP_CREATE_TIMESTAMP], [APP_CREATE_USERID], [APP_CREATE_USER_GUID], [APP_CREATE_USER_DIRECTORY], [APP_LAST_UPDATE_TIMESTAMP], [APP_LAST_UPDATE_USERID], [APP_LAST_UPDATE_USER_GUID], [APP_LAST_UPDATE_USER_DIRECTORY] FROM inserted;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

CREATE TRIGGER [dbo].[PIMS_PRCMPJ_I_S_U_TR] ON [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS] INSTEAD OF UPDATE AS
SET NOCOUNT ON
BEGIN TRY
  IF NOT EXISTS (SELECT 1 FROM deleted) RETURN;

  -- The primary key may identify rows in WHERE, but must not be assigned in SET.
  IF UPDATE([PROPERTY_COMPARISON_JOB_STATUS_ID])
    THROW 50001, 'Changing the primary key of this table is not permitted.', 1;

  IF EXISTS (SELECT 1 FROM inserted i INNER JOIN deleted d ON i.[PROPERTY_COMPARISON_JOB_STATUS_ID] = d.[PROPERTY_COMPARISON_JOB_STATUS_ID]
             WHERE i.[CONCURRENCY_CONTROL_NUMBER] <> d.[CONCURRENCY_CONTROL_NUMBER] + 1)
    RAISERROR('CONCURRENCY FAILURE.', 16, 1);

  UPDATE target
  SET target.[PROPERTY_COMPARISON_JOB_STATUS_ID] = i.[PROPERTY_COMPARISON_JOB_STATUS_ID],
      target.[PROPERTY_COMPARISON_EXECUTION_ID] = i.[PROPERTY_COMPARISON_EXECUTION_ID],
      target.[PROPERTY_ID] = i.[PROPERTY_ID],
      target.[STATUS] = i.[STATUS],
      target.[OUTCOME] = i.[OUTCOME],
      target.[ATTEMPT_COUNT] = i.[ATTEMPT_COUNT],
      target.[ERROR] = i.[ERROR],
      target.[CONCURRENCY_CONTROL_NUMBER] = i.[CONCURRENCY_CONTROL_NUMBER],
      target.[APP_LAST_UPDATE_TIMESTAMP] = i.[APP_LAST_UPDATE_TIMESTAMP],
      target.[APP_LAST_UPDATE_USERID] = i.[APP_LAST_UPDATE_USERID],
      target.[APP_LAST_UPDATE_USER_GUID] = i.[APP_LAST_UPDATE_USER_GUID],
      target.[APP_LAST_UPDATE_USER_DIRECTORY] = i.[APP_LAST_UPDATE_USER_DIRECTORY],
      target.[DB_LAST_UPDATE_TIMESTAMP] = GETUTCDATE(),
      target.[DB_LAST_UPDATE_USERID] = USER_NAME()
  FROM [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS] target
  INNER JOIN inserted i ON target.[PROPERTY_COMPARISON_JOB_STATUS_ID] = i.[PROPERTY_COMPARISON_JOB_STATUS_ID];
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

-- Maintain audit and concurrency fields for PIMS_PROPERTY_PARCEL_SNAPSHOT.
PRINT N'Maintain audit and concurrency fields for PIMS_PROPERTY_PARCEL_SNAPSHOT.';
GO
CREATE TRIGGER [dbo].[PIMS_PRPSNP_I_S_I_TR] ON [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT] INSTEAD OF INSERT AS
SET NOCOUNT ON
BEGIN TRY
  IF NOT EXISTS (SELECT 1 FROM inserted) RETURN;

  -- Serialize snapshot writers for each affected property until transaction end.
  DECLARE @LockedProperties bigint;
  SELECT @LockedProperties = COUNT_BIG(*)
  FROM dbo.PIMS_PROPERTY p WITH (UPDLOCK, HOLDLOCK)
  INNER JOIN (SELECT DISTINCT PROPERTY_ID FROM inserted) affected ON affected.PROPERTY_ID = p.PROPERTY_ID;

  -- Periods are [EFFECTIVE_DT, EXPIRY_DT); equal endpoints form an empty period.
  IF EXISTS (
    SELECT 1 FROM inserted i
    INNER JOIN dbo.PIMS_PROPERTY_PARCEL_SNAPSHOT existing WITH (UPDLOCK, HOLDLOCK)
      ON existing.PROPERTY_ID = i.PROPERTY_ID
    WHERE NOT EXISTS (SELECT 1 FROM inserted replaced WHERE replaced.PROPERTY_PARCEL_SNAPSHOT_ID = existing.PROPERTY_PARCEL_SNAPSHOT_ID)
      AND (i.EXPIRY_DT IS NULL OR i.EFFECTIVE_DT < i.EXPIRY_DT)
      AND (existing.EXPIRY_DT IS NULL OR existing.EFFECTIVE_DT < existing.EXPIRY_DT)
      AND (existing.EXPIRY_DT IS NULL OR i.EFFECTIVE_DT < existing.EXPIRY_DT)
      AND (i.EXPIRY_DT IS NULL OR existing.EFFECTIVE_DT < i.EXPIRY_DT)
  ) OR EXISTS (
    SELECT 1 FROM inserted a INNER JOIN inserted b
      ON a.PROPERTY_ID = b.PROPERTY_ID AND a.PROPERTY_PARCEL_SNAPSHOT_ID < b.PROPERTY_PARCEL_SNAPSHOT_ID
    WHERE (a.EXPIRY_DT IS NULL OR a.EFFECTIVE_DT < a.EXPIRY_DT)
      AND (b.EXPIRY_DT IS NULL OR b.EFFECTIVE_DT < b.EXPIRY_DT)
      AND (b.EXPIRY_DT IS NULL OR a.EFFECTIVE_DT < b.EXPIRY_DT)
      AND (a.EXPIRY_DT IS NULL OR b.EFFECTIVE_DT < a.EXPIRY_DT)
  )
    THROW 50002, 'Snapshot periods for a property must not overlap.', 1;

  INSERT INTO [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT] ([PROPERTY_PARCEL_SNAPSHOT_ID], [PROPERTY_ID], [BOUNDARY], [LEGAL_DESCRIPTION], [SURVEY_PLAN_NUMBER], [IS_BCTFA_OWNED], [IS_LEGAL_DESCRIPTION_MANUAL], [LEGAL_DESCRIPTION_UPDATED_DT], [LEGAL_DESCRIPTION_UPDATED_USERID], [SOURCE_UPDATED_DT], [EFFECTIVE_DT], [EXPIRY_DT], [CONCURRENCY_CONTROL_NUMBER], [APP_CREATE_TIMESTAMP], [APP_CREATE_USERID], [APP_CREATE_USER_GUID], [APP_CREATE_USER_DIRECTORY], [APP_LAST_UPDATE_TIMESTAMP], [APP_LAST_UPDATE_USERID], [APP_LAST_UPDATE_USER_GUID], [APP_LAST_UPDATE_USER_DIRECTORY])
  SELECT [PROPERTY_PARCEL_SNAPSHOT_ID], [PROPERTY_ID], [BOUNDARY], [LEGAL_DESCRIPTION], [SURVEY_PLAN_NUMBER], [IS_BCTFA_OWNED], [IS_LEGAL_DESCRIPTION_MANUAL], [LEGAL_DESCRIPTION_UPDATED_DT], [LEGAL_DESCRIPTION_UPDATED_USERID], [SOURCE_UPDATED_DT], [EFFECTIVE_DT], [EXPIRY_DT], [CONCURRENCY_CONTROL_NUMBER], [APP_CREATE_TIMESTAMP], [APP_CREATE_USERID], [APP_CREATE_USER_GUID], [APP_CREATE_USER_DIRECTORY], [APP_LAST_UPDATE_TIMESTAMP], [APP_LAST_UPDATE_USERID], [APP_LAST_UPDATE_USER_GUID], [APP_LAST_UPDATE_USER_DIRECTORY] FROM inserted;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

CREATE TRIGGER [dbo].[PIMS_PRPSNP_I_S_U_TR] ON [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT] INSTEAD OF UPDATE AS
SET NOCOUNT ON
BEGIN TRY
  IF NOT EXISTS (SELECT 1 FROM deleted) RETURN;

  -- The primary key may identify rows in WHERE, but must not be assigned in SET.
  IF UPDATE([PROPERTY_PARCEL_SNAPSHOT_ID])
    THROW 50001, 'Changing the primary key of this table is not permitted.', 1;

  IF EXISTS (SELECT 1 FROM inserted i INNER JOIN deleted d ON i.[PROPERTY_PARCEL_SNAPSHOT_ID] = d.[PROPERTY_PARCEL_SNAPSHOT_ID]
             WHERE i.[CONCURRENCY_CONTROL_NUMBER] <> d.[CONCURRENCY_CONTROL_NUMBER] + 1)
    RAISERROR('CONCURRENCY FAILURE.', 16, 1);

  -- Serialize snapshot writers for each affected property until transaction end.
  DECLARE @LockedProperties bigint;
  SELECT @LockedProperties = COUNT_BIG(*)
  FROM dbo.PIMS_PROPERTY p WITH (UPDLOCK, HOLDLOCK)
  INNER JOIN (SELECT DISTINCT PROPERTY_ID FROM inserted) affected ON affected.PROPERTY_ID = p.PROPERTY_ID;

  -- Periods are [EFFECTIVE_DT, EXPIRY_DT); equal endpoints form an empty period.
  IF EXISTS (
    SELECT 1 FROM inserted i
    INNER JOIN dbo.PIMS_PROPERTY_PARCEL_SNAPSHOT existing WITH (UPDLOCK, HOLDLOCK)
      ON existing.PROPERTY_ID = i.PROPERTY_ID
    WHERE NOT EXISTS (SELECT 1 FROM inserted replaced WHERE replaced.PROPERTY_PARCEL_SNAPSHOT_ID = existing.PROPERTY_PARCEL_SNAPSHOT_ID)
      AND (i.EXPIRY_DT IS NULL OR i.EFFECTIVE_DT < i.EXPIRY_DT)
      AND (existing.EXPIRY_DT IS NULL OR existing.EFFECTIVE_DT < existing.EXPIRY_DT)
      AND (existing.EXPIRY_DT IS NULL OR i.EFFECTIVE_DT < existing.EXPIRY_DT)
      AND (i.EXPIRY_DT IS NULL OR existing.EFFECTIVE_DT < i.EXPIRY_DT)
  ) OR EXISTS (
    SELECT 1 FROM inserted a INNER JOIN inserted b
      ON a.PROPERTY_ID = b.PROPERTY_ID AND a.PROPERTY_PARCEL_SNAPSHOT_ID < b.PROPERTY_PARCEL_SNAPSHOT_ID
    WHERE (a.EXPIRY_DT IS NULL OR a.EFFECTIVE_DT < a.EXPIRY_DT)
      AND (b.EXPIRY_DT IS NULL OR b.EFFECTIVE_DT < b.EXPIRY_DT)
      AND (b.EXPIRY_DT IS NULL OR a.EFFECTIVE_DT < b.EXPIRY_DT)
      AND (a.EXPIRY_DT IS NULL OR b.EFFECTIVE_DT < a.EXPIRY_DT)
  )
    THROW 50002, 'Snapshot periods for a property must not overlap.', 1;

  UPDATE target
  SET target.[PROPERTY_PARCEL_SNAPSHOT_ID] = i.[PROPERTY_PARCEL_SNAPSHOT_ID],
      target.[PROPERTY_ID] = i.[PROPERTY_ID],
      target.[BOUNDARY] = i.[BOUNDARY],
      target.[LEGAL_DESCRIPTION] = i.[LEGAL_DESCRIPTION],
      target.[SURVEY_PLAN_NUMBER] = i.[SURVEY_PLAN_NUMBER],
      target.[IS_BCTFA_OWNED] = i.[IS_BCTFA_OWNED],
      target.[IS_LEGAL_DESCRIPTION_MANUAL] = i.[IS_LEGAL_DESCRIPTION_MANUAL],
      target.[LEGAL_DESCRIPTION_UPDATED_DT] = i.[LEGAL_DESCRIPTION_UPDATED_DT],
      target.[LEGAL_DESCRIPTION_UPDATED_USERID] = i.[LEGAL_DESCRIPTION_UPDATED_USERID],
      target.[SOURCE_UPDATED_DT] = i.[SOURCE_UPDATED_DT],
      target.[EFFECTIVE_DT] = i.[EFFECTIVE_DT],
      target.[EXPIRY_DT] = i.[EXPIRY_DT],
      target.[CONCURRENCY_CONTROL_NUMBER] = i.[CONCURRENCY_CONTROL_NUMBER],
      target.[APP_LAST_UPDATE_TIMESTAMP] = i.[APP_LAST_UPDATE_TIMESTAMP],
      target.[APP_LAST_UPDATE_USERID] = i.[APP_LAST_UPDATE_USERID],
      target.[APP_LAST_UPDATE_USER_GUID] = i.[APP_LAST_UPDATE_USER_GUID],
      target.[APP_LAST_UPDATE_USER_DIRECTORY] = i.[APP_LAST_UPDATE_USER_DIRECTORY],
      target.[DB_LAST_UPDATE_TIMESTAMP] = GETUTCDATE(),
      target.[DB_LAST_UPDATE_USERID] = USER_NAME()
  FROM [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT] target
  INNER JOIN inserted i ON target.[PROPERTY_PARCEL_SNAPSHOT_ID] = i.[PROPERTY_PARCEL_SNAPSHOT_ID];
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Maintain audit and concurrency fields for PIMS_PROPERTY_COMPARISON_EXECUTION.';
GO
CREATE TRIGGER [dbo].[PIMS_PRCMPX_A_S_IUD_TR] ON [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION] FOR INSERT, UPDATE, DELETE AS
SET NOCOUNT ON
BEGIN TRY
  DECLARE @curr_date datetime = GETUTCDATE();
  IF NOT EXISTS (SELECT 1 FROM inserted) AND NOT EXISTS (SELECT 1 FROM deleted) RETURN;

  UPDATE [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_HIST] SET [END_DATE_HIST] = @curr_date
  WHERE [PROPERTY_COMPARISON_EXECUTION_ID] IN (SELECT [PROPERTY_COMPARISON_EXECUTION_ID] FROM deleted) AND [END_DATE_HIST] IS NULL;

  INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_HIST] ([PROPERTY_COMPARISON_EXECUTION_ID], [EXECUTION_GUID], [STATUS], [STARTED_DT], [COMPLETED_DT], [LAST_ERROR], [LOCK_TOKEN_GUID], [LOCKED_UNTIL_DT], [CONCURRENCY_CONTROL_NUMBER], [APP_CREATE_TIMESTAMP], [APP_CREATE_USERID], [APP_CREATE_USER_GUID], [APP_CREATE_USER_DIRECTORY], [APP_LAST_UPDATE_TIMESTAMP], [APP_LAST_UPDATE_USERID], [APP_LAST_UPDATE_USER_GUID], [APP_LAST_UPDATE_USER_DIRECTORY], [DB_CREATE_TIMESTAMP], [DB_CREATE_USERID], [DB_LAST_UPDATE_TIMESTAMP], [DB_LAST_UPDATE_USERID], [_PROPERTY_COMPARISON_EXECUTION_HIST_ID], [END_DATE_HIST], [EFFECTIVE_DATE_HIST])
  SELECT [PROPERTY_COMPARISON_EXECUTION_ID], [EXECUTION_GUID], [STATUS], [STARTED_DT], [COMPLETED_DT], [LAST_ERROR], [LOCK_TOKEN_GUID], [LOCKED_UNTIL_DT], [CONCURRENCY_CONTROL_NUMBER], [APP_CREATE_TIMESTAMP], [APP_CREATE_USERID], [APP_CREATE_USER_GUID], [APP_CREATE_USER_DIRECTORY], [APP_LAST_UPDATE_TIMESTAMP], [APP_LAST_UPDATE_USERID], [APP_LAST_UPDATE_USER_GUID], [APP_LAST_UPDATE_USER_DIRECTORY], [DB_CREATE_TIMESTAMP], [DB_CREATE_USERID], [DB_LAST_UPDATE_TIMESTAMP], [DB_LAST_UPDATE_USERID], NEXT VALUE FOR [dbo].[PIMS_PROPERTY_COMPARISON_EXECUTION_H_ID_SEQ], NULL, @curr_date FROM inserted;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Maintain audit and concurrency fields for PIMS_PROPERTY_COMPARISON_JOB_STATUS.';
GO
CREATE TRIGGER [dbo].[PIMS_PRCMPJ_A_S_IUD_TR] ON [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS] FOR INSERT, UPDATE, DELETE AS
SET NOCOUNT ON
BEGIN TRY
  DECLARE @curr_date datetime = GETUTCDATE();
  IF NOT EXISTS (SELECT 1 FROM inserted) AND NOT EXISTS (SELECT 1 FROM deleted) RETURN;

  UPDATE [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_HIST] SET [END_DATE_HIST] = @curr_date
  WHERE [PROPERTY_COMPARISON_JOB_STATUS_ID] IN (SELECT [PROPERTY_COMPARISON_JOB_STATUS_ID] FROM deleted) AND [END_DATE_HIST] IS NULL;

  INSERT INTO [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_HIST] ([PROPERTY_COMPARISON_JOB_STATUS_ID], [PROPERTY_COMPARISON_EXECUTION_ID], [PROPERTY_ID], [STATUS], [OUTCOME], [ATTEMPT_COUNT], [ERROR], [CONCURRENCY_CONTROL_NUMBER], [APP_CREATE_TIMESTAMP], [APP_CREATE_USERID], [APP_CREATE_USER_GUID], [APP_CREATE_USER_DIRECTORY], [APP_LAST_UPDATE_TIMESTAMP], [APP_LAST_UPDATE_USERID], [APP_LAST_UPDATE_USER_GUID], [APP_LAST_UPDATE_USER_DIRECTORY], [DB_CREATE_TIMESTAMP], [DB_CREATE_USERID], [DB_LAST_UPDATE_TIMESTAMP], [DB_LAST_UPDATE_USERID], [_PROPERTY_COMPARISON_JOB_STATUS_HIST_ID], [END_DATE_HIST], [EFFECTIVE_DATE_HIST])
  SELECT [PROPERTY_COMPARISON_JOB_STATUS_ID], [PROPERTY_COMPARISON_EXECUTION_ID], [PROPERTY_ID], [STATUS], [OUTCOME], [ATTEMPT_COUNT], [ERROR], [CONCURRENCY_CONTROL_NUMBER], [APP_CREATE_TIMESTAMP], [APP_CREATE_USERID], [APP_CREATE_USER_GUID], [APP_CREATE_USER_DIRECTORY], [APP_LAST_UPDATE_TIMESTAMP], [APP_LAST_UPDATE_USERID], [APP_LAST_UPDATE_USER_GUID], [APP_LAST_UPDATE_USER_DIRECTORY], [DB_CREATE_TIMESTAMP], [DB_CREATE_USERID], [DB_LAST_UPDATE_TIMESTAMP], [DB_LAST_UPDATE_USERID], NEXT VALUE FOR [dbo].[PIMS_PROPERTY_COMPARISON_JOB_STATUS_H_ID_SEQ], NULL, @curr_date FROM inserted;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
GO

PRINT N'Maintain audit and concurrency fields for PIMS_PROPERTY_PARCEL_SNAPSHOT.';
GO
CREATE TRIGGER [dbo].[PIMS_PRPSNP_A_S_IUD_TR] ON [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT] FOR INSERT, UPDATE, DELETE AS
SET NOCOUNT ON
BEGIN TRY
  DECLARE @curr_date datetime = GETUTCDATE();
  IF NOT EXISTS (SELECT 1 FROM inserted) AND NOT EXISTS (SELECT 1 FROM deleted) RETURN;

  UPDATE [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT_HIST] SET [END_DATE_HIST] = @curr_date
  WHERE [PROPERTY_PARCEL_SNAPSHOT_ID] IN (SELECT [PROPERTY_PARCEL_SNAPSHOT_ID] FROM deleted) AND [END_DATE_HIST] IS NULL;

  INSERT INTO [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT_HIST] ([PROPERTY_PARCEL_SNAPSHOT_ID], [PROPERTY_ID], [BOUNDARY], [LEGAL_DESCRIPTION], [SURVEY_PLAN_NUMBER], [IS_BCTFA_OWNED], [IS_LEGAL_DESCRIPTION_MANUAL], [LEGAL_DESCRIPTION_UPDATED_DT], [LEGAL_DESCRIPTION_UPDATED_USERID], [SOURCE_UPDATED_DT], [EFFECTIVE_DT], [EXPIRY_DT], [CONCURRENCY_CONTROL_NUMBER], [APP_CREATE_TIMESTAMP], [APP_CREATE_USERID], [APP_CREATE_USER_GUID], [APP_CREATE_USER_DIRECTORY], [APP_LAST_UPDATE_TIMESTAMP], [APP_LAST_UPDATE_USERID], [APP_LAST_UPDATE_USER_GUID], [APP_LAST_UPDATE_USER_DIRECTORY], [DB_CREATE_TIMESTAMP], [DB_CREATE_USERID], [DB_LAST_UPDATE_TIMESTAMP], [DB_LAST_UPDATE_USERID], [_PROPERTY_PARCEL_SNAPSHOT_HIST_ID], [END_DATE_HIST], [EFFECTIVE_DATE_HIST])
  SELECT [PROPERTY_PARCEL_SNAPSHOT_ID], [PROPERTY_ID], [BOUNDARY], [LEGAL_DESCRIPTION], [SURVEY_PLAN_NUMBER], [IS_BCTFA_OWNED], [IS_LEGAL_DESCRIPTION_MANUAL], [LEGAL_DESCRIPTION_UPDATED_DT], [LEGAL_DESCRIPTION_UPDATED_USERID], [SOURCE_UPDATED_DT], [EFFECTIVE_DT], [EXPIRY_DT], [CONCURRENCY_CONTROL_NUMBER], [APP_CREATE_TIMESTAMP], [APP_CREATE_USERID], [APP_CREATE_USER_GUID], [APP_CREATE_USER_DIRECTORY], [APP_LAST_UPDATE_TIMESTAMP], [APP_LAST_UPDATE_USERID], [APP_LAST_UPDATE_USER_GUID], [APP_LAST_UPDATE_USER_DIRECTORY], [DB_CREATE_TIMESTAMP], [DB_CREATE_USERID], [DB_LAST_UPDATE_TIMESTAMP], [DB_LAST_UPDATE_USERID], NEXT VALUE FOR [dbo].[PIMS_PROPERTY_PARCEL_SNAPSHOT_H_ID_SEQ], NULL, @curr_date FROM inserted;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  EXEC pims_error_handling;
END CATCH;
GO
IF @@ERROR <> 0 SET NOEXEC ON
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
