-- -----------------------------------------------------------------------------
-- Seed the PIMS_PROPERTY_PARCEL_SNAPSHOT table with the initial current snapshot
-- of every existing PIMS_PROPERTY record.
--
-- SOURCE_UPDATED_DT is left NULL because PMBC data has not been applied yet.
-- Properties that already have a current snapshot are skipped.
-- . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
-- Author        Date         Comment
-- ------------  -----------  --------------------------------------------------
-- Arturo Reyes  2026-Dec-22  Initial version
-- -----------------------------------------------------------------------------
SET NOCOUNT ON;
GO
SET XACT_ABORT ON;
GO
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
GO
BEGIN TRY
    BEGIN TRANSACTION;

    DECLARE @ExportTime AS DATETIME = GETUTCDATE();
    DECLARE @SourceCount AS BIGINT;
    DECLARE @ExistingCount AS BIGINT;
    DECLARE @InsertedCount AS BIGINT;
    DECLARE @FinalCount AS BIGINT;

    -- Counts before the insert, used for the final check.
    SELECT @SourceCount = COUNT_BIG(*)
    FROM dbo.PIMS_PROPERTY;

    SELECT @ExistingCount = COUNT_BIG(*)
    FROM dbo.PIMS_PROPERTY AS p
    WHERE EXISTS (
        SELECT 1
        FROM dbo.PIMS_PROPERTY_PARCEL_SNAPSHOT AS s
        WHERE s.PROPERTY_ID = p.PROPERTY_ID
          AND s.EXPIRY_DT IS NULL
    );

    -- Property history with a normalized legal description: NULL equals '', CR/LF
    -- differences and outer spaces are ignored, and comparison is case-sensitive.
    WITH versions AS (
        SELECT
            h.PROPERTY_ID,
            h._PROPERTY_HIST_ID,
            h.EFFECTIVE_DATE_HIST,
            h.APP_LAST_UPDATE_USERID,
            h.APP_LAST_UPDATE_USER_GUID,
            h.APP_LAST_UPDATE_TIMESTAMP,
            n.LEGAL_NORM
        FROM dbo.PIMS_PROPERTY_HIST AS h
        CROSS APPLY (
            SELECT LTRIM(RTRIM(
                REPLACE(COALESCE(h.LAND_LEGAL_DESCRIPTION, N''), NCHAR(13), N'')
            )) COLLATE Latin1_General_100_BIN2 AS LEGAL_NORM
        ) AS n
    ),
    -- Pair each version with the previous and first versions of the property.
    sequenced AS (
        SELECT
            v.*,
            ROW_NUMBER() OVER (
                PARTITION BY v.PROPERTY_ID
                ORDER BY v.EFFECTIVE_DATE_HIST, v._PROPERTY_HIST_ID
            ) AS VERSION_NO,
            LAG(v.LEGAL_NORM) OVER (
                PARTITION BY v.PROPERTY_ID
                ORDER BY v.EFFECTIVE_DATE_HIST, v._PROPERTY_HIST_ID
            ) AS PREV_LEGAL_NORM,
            LAG(v.APP_LAST_UPDATE_TIMESTAMP) OVER (
                PARTITION BY v.PROPERTY_ID
                ORDER BY v.EFFECTIVE_DATE_HIST, v._PROPERTY_HIST_ID
            ) AS PREV_APP_UPDATE_TIMESTAMP,
            FIRST_VALUE(v.LEGAL_NORM) OVER (
                PARTITION BY v.PROPERTY_ID
                ORDER BY v.EFFECTIVE_DATE_HIST, v._PROPERTY_HIST_ID
                ROWS UNBOUNDED PRECEDING
            ) AS FIRST_LEGAL_NORM
        FROM versions AS v
    ),
    -- Versions where the legal description changed, latest first.
    changes AS (
        SELECT
            s.*,
            ROW_NUMBER() OVER (
                PARTITION BY s.PROPERTY_ID
                ORDER BY s.VERSION_NO DESC
            ) AS CHANGE_RANK
        FROM sequenced AS s
        WHERE s.VERSION_NO > 1
          AND s.LEGAL_NORM <> s.PREV_LEGAL_NORM
    ),
    -- Properties whose current legal description was entered by a user.
	-- If latest change was reverted to original value then discard.
    manual_edits AS (
        SELECT
            c.PROPERTY_ID,
            c.APP_LAST_UPDATE_TIMESTAMP,
            c.APP_LAST_UPDATE_USERID
        FROM changes AS c
        WHERE c.CHANGE_RANK = 1 -- latest change only
          AND c.LEGAL_NORM <> c.FIRST_LEGAL_NORM -- not reverted to the first value
          AND c.APP_LAST_UPDATE_USER_GUID IS NOT NULL -- saved through the app
          AND c.APP_LAST_UPDATE_TIMESTAMP <> c.PREV_APP_UPDATE_TIMESTAMP -- skips SQL scripts that left the audit fields unchanged
    )
    INSERT INTO dbo.PIMS_PROPERTY_PARCEL_SNAPSHOT (
        PROPERTY_ID,
        BOUNDARY,
        LEGAL_DESCRIPTION,
        SURVEY_PLAN_NUMBER,
        IS_BCTFA_OWNED,
        SOURCE_UPDATED_DT,
        IS_LEGAL_DESCRIPTION_MANUAL,
        LEGAL_DESCRIPTION_UPDATED_DT,
        LEGAL_DESCRIPTION_UPDATED_USERID,
        EFFECTIVE_DT,
        EXPIRY_DT
    )
    SELECT
        p.PROPERTY_ID,
        p.BOUNDARY,
        p.LAND_LEGAL_DESCRIPTION,
        p.SURVEY_PLAN_NUMBER,
        -- A PID missing from the BCTFA list is not owned; no PID means unknown.
        CASE WHEN p.PID IS NOT NULL THEN COALESCE(b.IS_BCTFA_OWNED, 0) ELSE NULL END,
        NULL,
        CASE WHEN m.PROPERTY_ID IS NOT NULL THEN 1 ELSE 0 END,
        m.APP_LAST_UPDATE_TIMESTAMP,
        m.APP_LAST_UPDATE_USERID,
        @ExportTime,
        NULL
    FROM dbo.PIMS_PROPERTY AS p
    LEFT OUTER JOIN pmbc.PMBC_BCTFA_PID AS b
        ON b.PID = p.PID
    LEFT OUTER JOIN manual_edits AS m
        ON m.PROPERTY_ID = p.PROPERTY_ID
    WHERE NOT EXISTS (
        SELECT 1
        FROM dbo.PIMS_PROPERTY_PARCEL_SNAPSHOT AS s
        WHERE s.PROPERTY_ID = p.PROPERTY_ID
          AND s.EXPIRY_DT IS NULL
    );

    -- Must immediately follow the insert.
    SET @InsertedCount = ROWCOUNT_BIG();

    SELECT @FinalCount = COUNT_BIG(*)
    FROM dbo.PIMS_PROPERTY AS p
    WHERE EXISTS (
        SELECT 1
        FROM dbo.PIMS_PROPERTY_PARCEL_SNAPSHOT AS s
        WHERE s.PROPERTY_ID = p.PROPERTY_ID
          AND s.EXPIRY_DT IS NULL
    );

    PRINT CONCAT('Source properties: ', @SourceCount);
    PRINT CONCAT('Existing current snapshots: ', @ExistingCount);
    PRINT CONCAT('Inserted snapshots: ', @InsertedCount);
    PRINT CONCAT('Properties with a current snapshot: ', @FinalCount);

    -- Every property must have a current snapshot; otherwise roll back.
    IF @FinalCount <> @SourceCount
        OR @ExistingCount + @InsertedCount <> @SourceCount
        THROW 50001, 'Parcel snapshot export failed: property and snapshot counts do not match.', 1;

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0
        ROLLBACK;
    THROW;
END CATCH
GO
