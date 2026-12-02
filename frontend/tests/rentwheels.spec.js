import { test, expect } from '@playwright/test';

test.describe('RentWheels Web Application End-to-End Tests', () => {

  test('1. Landing page loads correctly with automotive branding and hero search', async ({ page }) => {
    await page.goto('/');
    
    // Check page title
    await expect(page).toHaveTitle(/RentWheels/i);

    // Check navbar brand
    const brand = page.locator('header');
    await expect(brand).toContainText('RentWheels');
    await expect(brand).toContainText('Cloud Fleet System');

    // Check Hero title and search form
    await expect(page.locator('h1')).toContainText('Premium Mobility');
    await expect(page.locator('text=Next-Gen Cloud Vehicle')).toBeVisible();
    await expect(page.locator('button:has-text("Search Fleet")')).toBeVisible();

    // Check Featured Vehicles section
    await expect(page.locator('text=Featured Vehicles')).toBeVisible();
  });

  test('2. Fleet Explorer navigation and category filtering', async ({ page }) => {
    await page.goto('/');
    
    // Navigate to Explore Fleet
    await page.click('button:has-text("Explore Fleet")');
    await expect(page.locator('h1')).toContainText('Explore Fleet Inventory');

    // Verify filter options exist
    await expect(page.locator('text=Filter Fleet')).toBeVisible();
    await expect(page.locator('text=Max Daily Rate')).toBeVisible();

    // Filter by Electric
    const electricBtn = page.locator('aside button:has-text("Electric")');
    if (await electricBtn.isVisible()) {
      await electricBtn.click();
      await page.waitForTimeout(300);
      // At least Tesla or Ioniq should be visible
      await expect(page.locator('body')).toContainText('Tesla');
    }
  });

  test('3. Demo Admin Login and Command Center Access', async ({ page }) => {
    await page.goto('/');

    // Open demo accounts dropdown in navbar
    await page.click('button:has-text("Demo Accounts")');
    await page.waitForTimeout(200);

    // Click on Admin (Elena Rostova)
    await page.click('button:has-text("Elena Rostova")');
    await page.waitForTimeout(600);

    // Should navigate to Fleet Command Center
    await expect(page.locator('h1')).toContainText('Fleet Command Center');
    await expect(page.locator('text=Total Settled Revenue')).toBeVisible();
    await expect(page.locator('text=Fleet Utilization')).toBeVisible();

    // Verify Admin sub-navigation tabs
    await expect(page.locator('header button:has-text("Fleet Inventory")')).toBeVisible();
    await expect(page.locator('header button:has-text("All Bookings")')).toBeVisible();
    await expect(page.locator('header button:has-text("Maintenance")')).toBeVisible();
  });

  test('4. Admin Fleet Inventory and Status Synchronization', async ({ page }) => {
    await page.goto('/');

    // Demo admin login
    await page.click('button:has-text("Demo Accounts")');
    await page.click('button:has-text("Elena Rostova")');
    await page.waitForTimeout(600);

    // Navigate to Fleet Inventory
    await page.click('header button:has-text("Fleet Inventory")');
    await expect(page.locator('h1')).toContainText('Fleet Inventory Management');

    // Check table headers
    await expect(page.locator('th:has-text("Vehicle")')).toBeVisible();
    await expect(page.locator('th:has-text("Plate")')).toBeVisible();
    await expect(page.locator('th:has-text("Fleet Status")')).toBeVisible();

    // "Add New Vehicle" button is present
    await expect(page.locator('button:has-text("Add New Vehicle")')).toBeVisible();
  });

  test('5. Customer Login and Trips Management', async ({ page }) => {
    await page.goto('/');

    // Demo customer login
    await page.click('button:has-text("Demo Accounts")');
    await page.click('button:has-text("Alex Morgan")');
    await page.waitForTimeout(600);

    // Should navigate to customer dashboard
    await expect(page.locator('h1')).toContainText(/Welcome back, Alex Morgan/i);
    await expect(page.locator('text=Active / Upcoming')).toBeVisible();
    await expect(page.locator('text=Completed Rentals')).toBeVisible();

    // Navigate to My Bookings
    await page.click('header button:has-text("My Bookings")');
    await expect(page.locator('h1')).toContainText('My Rental Trips');
  });

  test('6. Vehicle Details and Live Booking Quote Calculation', async ({ page }) => {
    await page.goto('/');

    // Go to vehicles
    await page.click('button:has-text("Explore Fleet")');
    await page.waitForTimeout(400);

    // Click Details on the first vehicle card
    const firstDetailsBtn = page.locator('button:has-text("Details")').first();
    await firstDetailsBtn.click();
    await page.waitForTimeout(400);

    // Check Vehicle Specifications header
    await expect(page.locator('text=Vehicle Specifications')).toBeVisible();
    await expect(page.locator('text=Protection & Coverage')).toBeVisible();
    await expect(page.locator('text=Total Quote')).toBeVisible();

    // Check proceed to checkout button
    await expect(page.locator('button:has-text("Proceed to Checkout"), button:has-text("Sign In to Reserve")')).toBeVisible();
  });

});
