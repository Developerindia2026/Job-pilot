import axios from "axios";

export const Find_Jobs = async (req, res) => {
  try {
    const { q, location, next_page_token } = req.query;

    if (!q || !location) {
      return res.status(400).json({
        success: false,
        message: "frontend Values not found",
      });
    }

    const SERPAPI_API = process.env.SERPAPI_API;
    if (!SERPAPI_API) {
      return res.status(400).json({
        success: false,
        message: "API NOT FOUND, server error",
      });
    }

    const fetchJobs = await axios.get(`https://serpapi.com/search.json`, {
      params: {
        engine: "google_jobs",
        location: location || "india",
        q: q || "software developer",
        api_key: SERPAPI_API,
        ...(next_page_token && {
          next_page_token,
        }),
      },
    });

    const data = fetchJobs.data.jobs_results;

    return res.status(200).json({
      success: true,
      message: "jobs succesfully fetched",
      data: data,
      next_page_token:
        fetchJobs.data.serpapi_pagination?.next_page_token || null,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "internal server error",
    });
  }
};
