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

  const createManagerSchema = yup.object({
    fullName: yup
      .string()
      .required("Full name is required")
      .test(
        "is-valid-name",
        "Full name must be at least 2 words, each with at least 2 letters",
        (value) => {
          if (!value) return false;
          const words = value.trim().split(/\s+/);
          return words.length >= 2 && words.every((word) => word.length >= 2);
        },
      ),

    email: yup
      .string()
      .email("Invalid email format")
      .required("Email is required"),

    nationalId: yup
      .string()
      .required("National ID is required")
      .matches(/^\d{14}$/, "National ID must be exactly 14 digits"), // ^ and $ ensure there are no extra characters

    phoneNumber: yup
      .string()
      .required("Phone number is required")
      .matches(/^\d{11}$/, "Phone number must be exactly 11 digits"),

    address: yup
      .string()
      .required("Address is required")
      .min(2, "Address must be at least 2 characters"),
  });

  return {
    loginSchema,
    createManagerSchema, // Export the new schema
  };
};
