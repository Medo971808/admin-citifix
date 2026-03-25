export const useAppearance = () => {
  const fontSize = useCookie<string>("app-font-size", {
    default: () => "medium",
  });

  return {
    fontSize,
  };
};
