using System.Runtime.Serialization;
using System.Text.Json.Serialization;

namespace Pims.Api.Models.CodeTypes
{
    [JsonConverter(typeof(JsonStringEnumMemberConverter))]
    public enum NotificationTypes
    {
        [EnumMember(Value = "TAKE_SRW")]
        TAKE_SRW,

        [EnumMember(Value = "TAKE_LAT")]
        TAKE_LAT,

        [EnumMember(Value = "TAKE_LTC")]
        TAKE_LTC,

        [EnumMember(Value = "TAKE_LPYBLE")]
        TAKE_LPYBLE,

        [EnumMember(Value = "L_RENEWAL")]
        L_RENEWAL,

        [EnumMember(Value = "L_INSURANCE")]
        L_INSURANCE,

        [EnumMember(Value = "L_CONSULTFN")]
        L_CONSULTFN,

        [EnumMember(Value = "NOC")]
        NOC,

        [EnumMember(Value = "ADV_PAY")]
        ADV_PAY,

        [EnumMember(Value = "AGMT_SIGND")]
        AGMT_SIGND,

        [EnumMember(Value = "EXPROPH_APPEFFDT")]
        EXPROPH_APPEFFDT,

        [EnumMember(Value = "EXPROPH_ADVPYSVDT")]
        EXPROPH_ADVPYSVDT,

        [EnumMember(Value = "EXPROPH_VESTDT")]
        EXPROPH_VESTDT,

        [EnumMember(Value = "L_ORIG_AGMT_EXPDT")]
        L_ORIG_AGMT_EXPDT,

        [EnumMember(Value = "AGMT_AGMTDT")]
        AGMT_AGMTDT,

        [EnumMember(Value = "AGMT_COMPTDT")]
        AGMT_COMPTDT,

        [EnumMember(Value = "AGMT_TERMINDT")]
        AGMT_TERMINDT,

        [EnumMember(Value = "AGMT_POSNDT")]
        AGMT_POSNDT,

        [EnumMember(Value = "DSP_AGMT_AGMTDT")]
        DSP_AGMT_AGMTDT,

        [EnumMember(Value = "DSP_AGMT_COMPTDT")]
        DSP_AGMT_COMPTDT,

        [EnumMember(Value = "DSP_AGMT_POSNDT")]
        DSP_AGMT_POSNDT,

        [EnumMember(Value = "DSP_AGMT_TERMDT")]
        DSP_AGMT_TERMDT,
        [EnumMember(Value = "ACQ_DLVDT")]
        ACQ_DLVDT,
        [EnumMember(Value = "DSP_SALE_LSTCONDDT")]
        DSP_SALE_LSTCONDDT,
        [EnumMember(Value = "DSP_SALE_COMPTDT")]
        DSP_SALE_COMPTDT,

        [EnumMember(Value = "DSP_OFFR_EXPDT")]
        DSP_OFFR_EXPDT,
        [EnumMember(Value = "L_PERIOD_EXPDT")]
        L_PERIOD_EXPDT,
    }
}
