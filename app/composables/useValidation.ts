import * as yup from "yup";

export const useValidation = () => {
  const loginSchema = yup.object({
    email: yup.string().email("Invalid email").required("Email is required"),
    password: yup
      .string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters")
      .matches(/[A-Z]/, "Must contain at least one uppercase letter")
      .matches(/[a-z]/, "Must contain at least one lowercase letter")
      .matches(/\d/, "Must contain at least one number")
      .matches(
        /[!@#$%^&*(),.?":{}|<>]/,
        "Must contain at least one special character",
      ),
  });

  const signUpSchema = yup.object({
    fullName: yup
      .string()
      .required("Full name is required")
      .min(4, "Full name must be at least 4 characters")
      .test(
        "two-words",
        "Full name must contain at least 2 words",
        (value) => !!value && value.trim().split(/\s+/).length >= 2,
      ),

    email: yup.string().email("Invalid email").required("Email is required"),

    password: yup
      .string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters")
      .matches(/[A-Z]/, "Must contain at least one uppercase letter")
      .matches(/[a-z]/, "Must contain at least one lowercase letter")
      .matches(/\d/, "Must contain at least one number")
      .matches(
        /[!@#$%^&*(),.?":{}|<>]/,
        "Must contain at least one special character",
      ),

    nationalNumber: yup
      .string()
      .required("National Number is required")
      .matches(/^\d{14}$/, "National Number must be exactly 14 digits"),

    phoneNumber: yup
      .string()
      .required("Phone Number is required")
      .matches(/^\d{11}$/, "Phone Number must be exactly 11 digits"),

    dateOfBirth: yup
      .date()
      .required("Date of birth is required")
      .max(new Date(), "Date cannot be in the future"),
  });

  const forgetPasswordSchema = yup.object({
    email: yup.string().email("Invalid email").required("Email is required"),
  });

  const resetPasswordSchema = yup.object({
    password: yup
      .string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters")
      .matches(/[A-Z]/, "Must contain at least one uppercase letter")
      .matches(/[a-z]/, "Must contain at least one lowercase letter")
      .matches(/\d/, "Must contain at least one number")
      .matches(
        /[!@#$%^&*(),.?":{}|<>]/,
        "Must contain at least one special character",
      ),
  });
  
  const changePasswordSchema = yup.object({
    currentPassword: yup
      .string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters")
      .matches(/[A-Z]/, "Must contain at least one uppercase letter")
      .matches(/[a-z]/, "Must contain at least one lowercase letter")
      .matches(/\d/, "Must contain at least one number")
      .matches(
        /[!@#$%^&*(),.?":{}|<>]/,
        "Must contain at least one special character",
      ),

    newPassword: yup
      .string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters")
      .matches(/[A-Z]/, "Must contain at least one uppercase letter")
      .matches(/[a-z]/, "Must contain at least one lowercase letter")
      .matches(/\d/, "Must contain at least one number")
      .matches(
        /[!@#$%^&*(),.?":{}|<>]/,
        "Must contain at least one special character",
      ),
  });

  return {
    loginSchema,
    signUpSchema,
    forgetPasswordSchema,
    resetPasswordSchema,
    changePasswordSchema
  };
};
