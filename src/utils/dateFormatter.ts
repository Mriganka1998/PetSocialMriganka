export const formatDate = (
  dateValue: any,
  locale: string = "en-IN",
  options?: Intl.DateTimeFormatOptions
): string => {
  if (dateValue === null || dateValue === undefined) {
    return "Invalid Date";
  }

  let normalized: any = dateValue;
  if (Array.isArray(dateValue) && dateValue.length > 0) {
    normalized = dateValue[0];
  } else if (typeof dateValue === "object") {
    if (dateValue instanceof Date) normalized = dateValue.toISOString();
    else if (typeof dateValue.toISOString === "function")
      normalized = dateValue.toISOString();
    else if (dateValue.value) normalized = dateValue.value;
  }

  try {
    const date = new Date(normalized);
    if (isNaN(date.getTime())) {
      return "Invalid Date";
    }

    const defaultOptions: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      ...options,
    };

    return date.toLocaleDateString(locale, defaultOptions);
  } catch (error) {
    console.error("Date formatting error:", error, "Value:", dateValue);
    return "Invalid Date";
  }
};
export const formatDateTime = (
  dateValue: any,
  locale: string = "en-IN"
): string => {
  if (dateValue === null || dateValue === undefined) {
    return "Invalid Date";
  }

  let normalized: any = dateValue;
  if (Array.isArray(dateValue) && dateValue.length > 0) {
    normalized = dateValue[0];
  } else if (typeof dateValue === "object") {
    if (dateValue instanceof Date) normalized = dateValue.toISOString();
    else if (typeof dateValue.toISOString === "function")
      normalized = dateValue.toISOString();
    else if (dateValue.value) normalized = dateValue.value;
  }

  try {
    const date = new Date(normalized);

    if (isNaN(date.getTime())) {
      return "Invalid Date";
    }

    return date.toLocaleString(locale, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch (error) {
    console.error("DateTime formatting error:", error, "Value:", dateValue);
    return "Invalid Date";
  }
};
