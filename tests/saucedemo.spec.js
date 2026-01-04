const { test, expect } = require('@playwright/test');
const LoginPage = require('../page_objects/LoginPage');
const ProductsPage = require('../page_objects/ProductsPage');
const ShoppingCartPage = require('../page_objects/ShoppingCartPage');
const CheckoutPage = require('../page_objects/CheckoutPage');

test('Saucedemo end-to-end purchase flow', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const productsPage = new ProductsPage(page);
  const shoppingCartPage = new ShoppingCartPage(page);
  const checkoutPage = new CheckoutPage(page);

  await page.goto('https://www.saucedemo.com/');
  await loginPage.login('standard_user', 'secret_sauce');

  // Add a product to the cart and verify
  await productsPage.addProductToCart('sauce-labs-backpack');
  const inCart = await shoppingCartPage.isProductInCart('Sauce Labs Backpack');
  expect(inCart).toBeTruthy();

  // Go to shopping cart
  await productsPage.goToShoppingCart();

  // Verify product is displayed on inventory page
  await page.goto('https://www.saucedemo.com/inventory.html');
  const productToVerify = 'Sauce Labs Backpack';
  await productsPage.verifyProductOnPage(productToVerify);
  const displayed = await productsPage.isProductDisplayed(productToVerify);
  expect(displayed).toBeTruthy();

  // Sort products (use value 'lohi' for Price low to high)
  await page.goto('https://www.saucedemo.com/inventory.html');
  await productsPage.sortProducts('lohi');

  // Proceed to checkout
  await productsPage.goToShoppingCart();
  await shoppingCartPage.checkout();

  // Fill checkout info and complete purchase
  await checkoutPage.fillCheckoutInformation('John', 'Doe', '12345');
  await checkoutPage.verifyOrderSummary('Sauce Labs Backpack');
  await checkoutPage.completePurchase();
  const success = await checkoutPage.isPurchaseSuccessful();
  expect(success).toBeTruthy();
});
