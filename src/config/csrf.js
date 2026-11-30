const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8080/transparency-portal"
).replace(/\/$/, "");

// Store CSRF token in memory
let cachedCsrfToken = null;
let cachedCsrfHeaderName = null;
let csrfTokenPromise = null;

const getCsrfData = async () => {
  if (cachedCsrfToken && cachedCsrfHeaderName) {
    console.log("Using cached CSRF token and header name."+cachedCsrfToken+", "+cachedCsrfHeaderName);
    return {
      token: cachedCsrfToken,
      headerName: cachedCsrfHeaderName,
    };
  }

  if (csrfTokenPromise) {
    return csrfTokenPromise;
  }

  csrfTokenPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/csrf`, {
        method: "GET",
        credentials: "include",
        mode: "cors",
      });

      if (!response.ok) {
        throw new Error("Unable to retrieve CSRF token.");
      }

      const csrfData = await response.json();

      if (!csrfData?.token) {
        throw new Error("CSRF token missing from server response.");
      }

      if (!csrfData?.headerName) {
        throw new Error("CSRF header name missing from server response.");
      }

      cachedCsrfToken = csrfData.token;
      cachedCsrfHeaderName = csrfData.headerName;

      console.log("Retrieved new CSRF token and header name."+cachedCsrfToken+", "+cachedCsrfHeaderName);

      return {
        token: cachedCsrfToken,
        headerName: cachedCsrfHeaderName,
      };
    } catch (error) {
      cachedCsrfToken = null;
      cachedCsrfHeaderName = null;
      throw error;
    } finally {
      csrfTokenPromise = null;
    }
  })();

  return csrfTokenPromise;
};

export const getCsrfToken = async () => (await getCsrfData()).token;

export const getCsrfHeaders = async () => {
  const { token, headerName } = await getCsrfData();
  return { [headerName]: token };
};

// Clear cached token after authentication changes
export const clearCsrfToken = () => {
  cachedCsrfToken = null;
  cachedCsrfHeaderName = null;
  csrfTokenPromise = null;
};
