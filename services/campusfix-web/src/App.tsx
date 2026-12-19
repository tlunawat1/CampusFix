import { FluentProvider, createLightTheme } from "@fluentui/react-components";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { DashboardPage } from "./pages/DashboardPage";
import { NewRequestPage } from "./pages/NewRequestPage";
import { RequestDetailPage } from "./pages/RequestDetailPage";
import { RequestsPage } from "./pages/RequestsPage";

const campusTheme = createLightTheme({
  10: "#020405", 20: "#091315", 30: "#102023", 40: "#162C31", 50: "#1C3940",
  60: "#22464F", 70: "#285460", 80: "#2F626F", 90: "#367180", 100: "#3D8092",
  110: "#4A90A1", 120: "#62A0AF", 130: "#7CB0BD", 140: "#98C1CA", 150: "#B5D2D8", 160: "#D3E3E7",
});

export default function App() {
  return (
    <FluentProvider theme={campusTheme}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/requests" element={<RequestsPage />} />
            <Route path="/requests/new" element={<NewRequestPage />} />
            <Route path="/requests/:id" element={<RequestDetailPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FluentProvider>
  );
}
