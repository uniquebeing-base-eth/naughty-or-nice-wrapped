
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { FarcasterProvider } from "@/contexts/FarcasterContext";
import Share from "./pages/Share";
import Bloomers from "./pages/Bloomers";
import BloomTipping from "./pages/BloomTipping";
import Wrapped from "./pages/Wrapped";
import Energy from "./pages/Energy";
import NotFound from "./pages/NotFound";
import WrappedApp from "./components/WrappedApp";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
      <FarcasterProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<WrappedApp />} />
              <Route path="/share" element={<Share />} />
              <Route path="/bloomers" element={<Bloomers />} />
              <Route path="/bloom-tipping" element={<BloomTipping />} />
              <Route path="/wrapped" element={<Wrapped />} />
              <Route path="/energy" element={<Energy />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </FarcasterProvider>
    </HelmetProvider>
  </QueryClientProvider>
);

export default App;
