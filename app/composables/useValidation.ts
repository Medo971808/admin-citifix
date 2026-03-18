import * as yup from "yup";

export const useValidation = () => {
  const { t } = useI18n();

  const getLoginSchema = () =>
    yup.object({
      email: yup
        .string()
        .email(t("validation.email"))
        .required(t("validation.required")),
      password: yup
        .string()
        .required(t("validation.required"))
        .min(8, t("validation.password.min"))
        .matches(/[A-Z]/, t("validation.password.upper"))
        .matches(/[a-z]/, t("validation.password.lower"))
        .matches(/\d/, t("validation.password.number"))
        .matches(/[!@#$%^&*(),.?":{}|<>]/, t("validation.password.special")),
    });

  const getCreateManagerSchema = () =>
    yup.object({
      fullName: yup
        .string()
        .required(t("validation.required"))
        .test("is-valid-name", t("validation.manager.fullName"), (value) => {
          if (!value) return false;
          const words = value.trim().split(/\s+/);
          return words.length >= 2 && words.every((word) => word.length >= 2);
        }),
      email: yup
        .string()
        .email(t("validation.email"))
        .required(t("validation.required")),
      nationalId: yup
        .string()
        .required(t("validation.required"))
        .matches(/^\d{14}$/, t("validation.manager.nationalId")),
      phoneNumber: yup
        .string()
        .required(t("validation.required"))
        .matches(/^\d{11}$/, t("validation.manager.phone")),
      address: yup
        .string()
        .required(t("validation.required"))
        .min(2, t("validation.manager.address")),
    });

  return {
    getLoginSchema,
    getCreateManagerSchema,
  };
};
