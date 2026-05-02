import { Layout } from "@/components/Layout";
import { ExcelPage } from "@/pages/ExcelPage";
import { HomePage } from "@/pages/HomePage";
import { PdfPage } from "@/pages/PdfPage";
import { PowerPointPage } from "@/pages/PowerPointPage";
import { WordPage } from "@/pages/WordPage";
import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const wordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/word",
  component: WordPage,
});

const excelRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/excel",
  component: ExcelPage,
});

const powerpointRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/powerpoint",
  component: PowerPointPage,
});

const pdfRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pdf",
  component: PdfPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  wordRoute,
  excelRoute,
  powerpointRoute,
  pdfRoute,
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
