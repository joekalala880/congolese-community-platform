import axios from "axios";
import toast from "react-hot-toast";

const API_URL = "https://congolese-community-platform.onrender.com";

// Uploaded files are private. To open one we ask the API for a short-lived
// link (it checks that you own the request or are an admin), then open it.
function ViewDocument({ service, requestId }) {
  const openFile = async (e) => {
    e.preventDefault();
    // Open the tab right away so the browser doesn't block it as a popup.
    const tab = window.open("", "_blank");
    try {
      const response = await axios.get(
        `${API_URL}/api/${service}/request/${requestId}/file`
      );
      if (tab) {
        tab.location.href = response.data.url;
      } else {
        window.location.href = response.data.url;
      }
    } catch (error) {
      if (tab) tab.close();
      toast.error(error.response?.data?.message || "Could not open the file");
    }
  };

  return (
    <a
      href="#"
      onClick={openFile}
      style={{ color: "#2563eb", fontWeight: "bold" }}
    >
      View Document
    </a>
  );
}

export default ViewDocument;
