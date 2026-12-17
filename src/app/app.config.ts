import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  LucideBanknote,
  LucideBell,
  LucideBuilding2,
  LucideCalendarClock,
  LucideChartColumn,
  LucideChevronLeft,
  LucideChevronRight,
  LucideLayoutDashboard,
  LucideLogOut,
  LucideMenu,
  LucidePackage,
  LucidePill,
  LucideReceipt,
  LucideSearch,
  LucideShoppingCart,
  LucideSparkles,
  LucideX,
  LucideTriangleAlert,
  LucideTruck,
  LucideUsers,
  provideLucideConfig,
  provideLucideIcons,
} from '@lucide/angular';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideLucideConfig({ size: 20, strokeWidth: 1.75 }),
    provideLucideIcons(
      LucideBanknote.icon,
      LucideBell.icon,
      LucideBuilding2.icon,
      LucideCalendarClock.icon,
      LucideChartColumn.icon,
      LucideChevronLeft.icon,
      LucideChevronRight.icon,
      LucideLayoutDashboard.icon,
      LucideLogOut.icon,
      LucideMenu.icon,
      LucidePackage.icon,
      LucidePill.icon,
      LucideReceipt.icon,
      LucideSearch.icon,
      LucideShoppingCart.icon,
      LucideSparkles.icon,
      LucideX.icon,
      LucideTriangleAlert.icon,
      LucideTruck.icon,
      LucideUsers.icon,
    ),
  ],
};
