import axios from "axios";
import { embedDashboard } from "@superset-ui/embedded-sdk";

const supersetUrl = "https://analytics.ciana.health";
const supersetApiUrl = `${supersetUrl}/api/v1/security`;

const SupersetService = {
  async getAccessToken() {
   const loginBody = {
            username: 'ciana_admin',
            password: 'Ciana@2025!#',
            provider: 'db',
            refresh: true,
        };

    const res = await axios.post(`${supersetApiUrl}/login`, loginBody, {
      headers: { "Content-Type": "application/json" },
    });

    const accessToken = res.data.access_token;
    sessionStorage.setItem("accessToken", accessToken);

    return accessToken;
  },

  async getGuestToken(dashboardId) {
    let accessToken = sessionStorage.getItem("accessToken");

    if (!accessToken) {
      accessToken = await this.getAccessToken();
    }

    const guestBody = {
      resources: [{ type: "dashboard", id: dashboardId }],
      rls: [],
      user: {
        username: "report-viewer",
        first_name: "report-viewer",
        last_name: "report-viewer",
      },
    };

    const res = await axios.post(`${supersetApiUrl}/guest_token/`, guestBody, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    return res.data.token;
  },

  async embedDashboard(dashboardId) {
    try {
      const token = await this.getGuestToken(dashboardId);

      embedDashboard({
        id: dashboardId,
        supersetDomain: supersetUrl,
        mountPoint: document.getElementById("superset_embedding_div"),
        fetchGuestToken: () => token,
        dashboardUiConfig: {
          hideTitle: true,
          hideChartControls: true,
          hideTab: true,
          filters: { visible: false, expanded: false },
          urlParams: {
            standalone: "1",
            show_filters: "0",
            show_native_filters: "0",
          },
        },
      });
    } catch (err) {
      console.error("Error embedding dashboard:", err);
    }
  },
};

export default SupersetService;
