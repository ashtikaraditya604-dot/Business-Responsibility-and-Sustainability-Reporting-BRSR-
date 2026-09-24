import {
  createFileRoute,
} from "@tanstack/react-router";

import BRSTenantManagement from "@/components/brsr/BRSTenantManagement";

export const Route =
  createFileRoute(
    "/brsr/tenant-management",
  )({
    component:
      BRSTenantManagement,
  });