import { randomUUID } from "node:crypto";
import {
  expect,
  request as playwrightRequest,
  test,
  type APIRequestContext,
  type BrowserContext,
  type Page,
} from "@playwright/test";

const apiUrl = process.env.E2E_API_URL ?? "http://127.0.0.1:4000";
const webUrl = process.env.E2E_WEB_URL ?? "http://127.0.0.1:3000";
const frontendOrigin = new URL(webUrl).origin;
const suffix = randomUUID().replaceAll("-", "").slice(0, 16);
const owner = {
  name: `E2E Owner ${suffix}`,
  username: `qa${suffix}`,
  email: `e2e-${suffix}@example.test`,
  password: `E2e!${randomUUID()}9a`,
};

let ownerApi: APIRequestContext;
let ownerStorage: Awaited<ReturnType<APIRequestContext["storageState"]>>;
let activeContext: BrowserContext;
let activePage: Page;
let pageErrors: string[];
let failedResponses: string[];

test.describe("account and workspace workflows", () => {
  test.beforeAll(async () => {
    ownerApi = await playwrightRequest.newContext({
      baseURL: apiUrl,
      extraHTTPHeaders: { Origin: frontendOrigin },
    });
    const registration = await ownerApi.post("/api/auth/register", {
      data: owner,
    });
    expect(registration.status(), `Dedicated test-account registration failed: ${await registration.text()}`).toBe(202);

    const login = await ownerApi.post("/api/auth/login", {
      data: { email: owner.email, password: owner.password },
    });
    expect(login.ok(), `Dedicated test-account login failed: ${await login.text()}`).toBeTruthy();
    ownerStorage = await ownerApi.storageState();
  });

  test.afterAll(async () => {
    await ownerApi?.dispose();
  });

  test.beforeEach(async ({ browser }) => {
    pageErrors = [];
    failedResponses = [];
    activeContext = await browser.newContext({ storageState: ownerStorage });
    activePage = await activeContext.newPage();
    activePage.on("pageerror", (error) => pageErrors.push(error.message));
    activePage.on("response", (response) => {
      if (response.status() >= 500) failedResponses.push(`${response.status()} ${response.url()}`);
    });
  });

  test.afterEach(async () => {
    expect(pageErrors, "Unexpected browser runtime errors").toEqual([]);
    expect(failedResponses, "Unexpected server errors").toEqual([]);
    await activeContext.close();
  });

  test("requires authentication and validates Origin and JSON input", async ({ request }) => {
    const unauthenticated = await request.get(`${apiUrl}/api/customers`);
    expect(unauthenticated.status()).toBe(401);

    const untrustedMutation = await request.post(`${apiUrl}/api/customers`, {
      data: {},
    });
    expect(untrustedMutation.status()).toBe(403);

    const malformedJson = await request.post(`${apiUrl}/api/customers`, {
      data: "{",
      headers: {
        "Content-Type": "application/json",
        Origin: frontendOrigin,
      },
    });
    expect(malformedJson.status()).toBe(400);
  });

  test("switches the sign-up language without clearing entered form values", async () => {
    await activeContext.clearCookies();
    await activePage.goto("/authPages/sign-up");
    const name = activePage.locator('input[name="name"]');
    const username = activePage.locator('input[name="username"]');
    const email = activePage.locator('input[name="email"]');
    const password = activePage.locator('input[name="password"]');
    await name.fill("Arabic Flow Test");
    await username.fill("arabicflow");
    await email.fill("arabic-flow@example.test");
    await password.fill("Valid!TestPassword123");

    await activePage.getByRole("button", { name: "العربية" }).click();
    await expect(activePage.locator("html")).toHaveAttribute("lang", "ar");
    await expect(activePage.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(name).toHaveValue("Arabic Flow Test");
    await expect(username).toHaveValue("arabicflow");
    await expect(email).toHaveValue("arabic-flow@example.test");
    await expect(password).toHaveValue("Valid!TestPassword123");

    await activePage.getByRole("button", { name: "English" }).click();
    await expect(activePage.locator("html")).toHaveAttribute("lang", "en");
    await expect(activePage.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(name).toHaveValue("Arabic Flow Test");
    await expect(email).toHaveValue("arabic-flow@example.test");
  });

  test("keeps the landing-page language and right-to-left layout after reload", async () => {
    await activeContext.clearCookies();
    await activePage.goto("/");
    const language = activePage.getByRole("combobox", { name: "Language" });
    await language.selectOption("ar");

    await expect(activePage.locator("html")).toHaveAttribute("lang", "ar");
    await expect(activePage.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(activePage.getByText("تعرّف على عملائك")).toBeAttached();

    await activePage.reload();
    await expect(language).toHaveValue("ar");
    await expect(activePage.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(activePage.getByText("تعرّف على عملائك")).toBeAttached();
  });

  test("applies and saves Arabic from the settings language switcher", async () => {
    await activePage.goto("/settings");
    const language = activePage.locator("#settings-language");
    await expect(language).toHaveValue("en");
    await language.selectOption("ar");

    await expect(activePage.locator("html")).toHaveAttribute("lang", "ar");
    await expect(activePage.locator("html")).toHaveAttribute("dir", "rtl");
    await activePage.getByRole("button", { name: "التفضيلات" }).click();
    await activePage.getByRole("button", { name: "حفظ التفضيلات" }).click();
    await expect(activePage.getByText("تم حفظ التفضيلات وتطبيقها.")).toBeVisible();
    await activePage.reload();
    await expect(language).toHaveValue("ar");
    await expect(activePage.locator("html")).toHaveAttribute("dir", "rtl");

    await language.selectOption("en");
    await activePage.getByRole("button", { name: "Preferences" }).click();
    await activePage.getByRole("button", { name: "Save preferences" }).click();
    await expect(activePage.locator("html")).toHaveAttribute("dir", "ltr");
  });

  test("recovers from a customer load failure and explains the first-use empty state", async () => {
    let customerReads = 0;
    await activePage.route("**/api/customers", async (route) => {
      if (route.request().method() !== "GET") {
        await route.continue();
        return;
      }
      customerReads += 1;
      if (customerReads === 1) {
        await route.fulfill({
          status: 429,
          contentType: "application/json",
          body: JSON.stringify({ error: "Please try again shortly." }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ customers: [] }),
      });
    });

    await activePage.goto("/customers");
    await expect(activePage.getByRole("heading", { name: "We couldn't open your CRM" })).toBeVisible();
    await activePage.getByRole("button", { name: "Try again" }).click();
    await expect(activePage.getByRole("heading", { name: "Your customer list starts here" })).toBeVisible();
    await expect(activePage.getByRole("button", { name: "Add first customer" })).toBeVisible();
    expect(customerReads).toBe(2);
  });

  test("creates an account-owned workspace and saves its optional business profile", async () => {
    const initialResponse = await ownerApi.get("/api/account/workspace");
    expect(initialResponse.ok()).toBeTruthy();
    expect((await initialResponse.json()).workspace).toMatchObject({
      name: `${owner.name}'s workspace`,
      businessName: null,
    });

    const businessName = `Workspace ${suffix}`;
    const updateResponse = await ownerApi.put("/api/account/onboarding", {
      data: { businessName, industry: "Consulting", country: "US" },
    });
    expect(updateResponse.ok()).toBeTruthy();

    const workspaceResponse = await ownerApi.get("/api/account/workspace");
    expect(workspaceResponse.ok()).toBeTruthy();
    expect((await workspaceResponse.json()).workspace).toMatchObject({
      name: businessName,
      businessName,
      industry: "Consulting",
      country: "US",
    });
  });

  test("prevents a second user from reading another user's customer profile", async () => {
    const created = await ownerApi.post("/api/customers", {
      data: { name: `Private customer ${suffix}`, status: "customer" },
    });
    expect(created.ok()).toBeTruthy();
    const customer = (await created.json()).customer as { id: string };

    const otherSuffix = randomUUID().replaceAll("-", "").slice(0, 16);
    const otherPassword = `E2e!${randomUUID()}9a`;
    const other = await playwrightRequest.newContext({
      baseURL: apiUrl,
      extraHTTPHeaders: { Origin: frontendOrigin },
    });
    try {
      const registration = await other.post("/api/auth/register", {
        data: {
          name: `Other user ${otherSuffix}`,
          username: `qa${otherSuffix}`,
          email: `e2e-${otherSuffix}@example.test`,
          password: otherPassword,
        },
      });
      expect(registration.status()).toBe(202);
      const login = await other.post("/api/auth/login", {
        data: {
          email: `e2e-${otherSuffix}@example.test`,
          password: otherPassword,
        },
      });
      expect(login.ok()).toBeTruthy();

      const workspaceResponse = await other.get("/api/account/workspace");
      expect(workspaceResponse.ok()).toBeTruthy();
      expect((await workspaceResponse.json()).workspace.name).toBe(`Other user ${otherSuffix}'s workspace`);

      const response = await other.get(`/api/customers/${customer.id}/profile`);
      expect(response.status()).toBe(404);
    } finally {
      await other.dispose();
    }
  });

  test("runs authenticated customer-to-revenue and operations API workflows", async () => {
    const customerResponse = await ownerApi.post("/api/customers", {
      data: { name: `Workflow customer ${suffix}`, status: "lead" },
    });
    expect(customerResponse.status()).toBe(201);
    const customer = (await customerResponse.json()).customer as { id: string };

    const qualified = await ownerApi.post(`/api/customers/${customer.id}/qualify`);
    expect(qualified.ok()).toBeTruthy();
    expect((await qualified.json()).customer.status).toBe("prospect");
    const converted = await ownerApi.post(`/api/customers/${customer.id}/convert`);
    expect(converted.ok()).toBeTruthy();
    expect((await converted.json()).customer.status).toBe("customer");

    const pipelineResponse = await ownerApi.get("/api/pipelines");
    expect(pipelineResponse.ok()).toBeTruthy();
    const pipelines = (await pipelineResponse.json()).pipelines as Array<{
      id: string;
      isDefault: boolean;
      stages: Array<{ id: string; isWon: boolean; isLost: boolean }>;
    }>;
    const pipeline = pipelines.find((item) => item.isDefault);
    expect(pipeline).toBeDefined();
    const activeStage = pipeline?.stages.find((stage) => !stage.isWon && !stage.isLost);
    const wonStage = pipeline?.stages.find((stage) => stage.isWon);
    expect(activeStage).toBeDefined();
    expect(wonStage).toBeDefined();
    const dealResponse = await ownerApi.post("/api/deals", {
      data: {
        pipelineId: pipeline?.id,
        stageId: activeStage?.id,
        customerId: customer.id,
        title: `Workflow deal ${suffix}`,
        amount: "1250.99",
        currency: "USD",
      },
    });
    expect(dealResponse.status()).toBe(201);
    const deal = (await dealResponse.json()).deal as { id: string };
    const wonDeal = await ownerApi.patch(`/api/deals/${deal.id}/stage`, {
      data: { stageId: wonStage?.id },
    });
    expect(wonDeal.ok(), await wonDeal.text()).toBeTruthy();
    expect((await wonDeal.json()).deal.status).toBe("won");

    const today = new Date().toISOString().slice(0, 10);
    const invoiceResponse = await ownerApi.post("/api/invoices", {
      data: {
        type: "invoice",
        customerId: customer.id,
        issueDate: today,
        dueDate: today,
        currency: "USD",
        taxRate: 7.5,
        items: [{ description: "Precision test item", quantity: 3, unitPrice: 0.1 }],
      },
    });
    expect(invoiceResponse.status()).toBe(201);
    const invoice = (await invoiceResponse.json()).invoice as {
      id: string;
      subtotal: string;
      taxAmount: string;
      total: string;
    };
    expect(invoice).toMatchObject({ subtotal: "0.30", taxAmount: "0.02", total: "0.32" });

    const paid = await ownerApi.patch(`/api/invoices/${invoice.id}/status`, {
      data: { status: "paid" },
    });
    expect(paid.ok()).toBeTruthy();
    const summaryResponse = await ownerApi.get("/api/invoices/summary");
    expect(summaryResponse.ok()).toBeTruthy();
    const summary = (await summaryResponse.json()).summary as Array<{
      currency: string;
      paidThisMonth: string;
    }>;
    expect(summary.find((item) => item.currency === "USD")?.paidThisMonth).toBe("0.32");

    const expenseResponse = await ownerApi.post("/api/expenses", {
      data: {
        title: `Workflow expense ${suffix}`,
        expenseDate: today,
        amount: "12.34",
        currency: "USD",
      },
    });
    expect(expenseResponse.status()).toBe(201);
    expect((await expenseResponse.json()).expense.amount).toBe("12.34");

    const taskResponse = await ownerApi.post("/api/tasks", {
      data: { title: `Workflow task ${suffix}`, customerId: customer.id },
    });
    expect(taskResponse.status()).toBe(201);
    const task = (await taskResponse.json()).task as { id: string; customerId: string };
    expect(task.customerId).toBe(customer.id);

    const start = new Date(Date.now() + 8 * 24 * 60 * 60 * 1000);
    start.setUTCHours(13, 0, 0, 0);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const appointmentResponse = await ownerApi.post("/api/appointments", {
      data: {
        title: `Workflow appointment ${suffix}`,
        customerId: customer.id,
        relatedTaskId: task.id,
        startAt: start.toISOString(),
        endAt: end.toISOString(),
        timezone: "UTC",
        overrideAvailability: true,
      },
    });
    expect(appointmentResponse.status()).toBe(201);
    const appointment = (await appointmentResponse.json()).appointment as {
      customerId: string;
      relatedTaskId: string;
    };
    expect(appointment).toMatchObject({ customerId: customer.id, relatedTaskId: task.id });

    for (const [path, key] of [
      ["/api/customers", "customers"],
      ["/api/invoices", "invoices"],
      ["/api/expenses", "expenses"],
      ["/api/tasks", "tasks"],
      ["/api/appointments", "appointments"],
    ] as const) {
      const response = await ownerApi.get(path);
      expect(response.ok(), `${path} should be available to the authenticated owner`).toBeTruthy();
      expect((await response.json())[key]).toBeDefined();
    }
  });

  test("guides a new account from onboarding through its first customer, deal, and follow-up", async () => {
    test.setTimeout(150_000);
    const account = {
      name: `Signup ${randomUUID().slice(0, 8)}`,
      username: `signup${randomUUID().replaceAll("-", "").slice(0, 12)}`,
      email: `signup-${randomUUID()}@example.test`,
      password: `E2e!${randomUUID()}9a`,
    };
    await activePage.goto("/authPages/sign-in");
    await expect(activePage.getByLabel("Email address")).toBeVisible();
    await activePage.goto("/authPages/sign-up");
    await activePage.getByLabel("Full name").fill(account.name);
    await activePage.getByLabel("Username").fill(account.username);
    await activePage.getByLabel("Email address").fill(account.email);
    await activePage.getByLabel("Password", { exact: true }).fill(account.password);
    await activePage.getByRole("checkbox").check();
    await activePage.getByRole("button", { name: "Create Account" }).click();
    await expect(activePage).toHaveURL(/\/onboarding$/);
    await expect(activePage.getByRole("heading", { name: "Welcome to BusinessOS" })).toBeVisible();
    await expect(activePage.getByText(/invoices help you bill customers/i)).toBeVisible();
    await activePage.getByRole("button", { name: "Personalize workspace" }).click();
    await expect(activePage.getByRole("heading", { name: "Workspace profile" })).toBeVisible();
    await activePage.getByRole("button", { name: "Skip this step" }).click();
    await expect(activePage.getByRole("heading", { name: "Regional preferences" })).toBeVisible();
    await activePage.getByLabel("Language").selectOption("ar");
    await expect(activePage.locator("main")).toHaveAttribute("dir", "rtl");
    await activePage.getByRole("button", { name: "إكمال الإعداد" }).click();
    await expect(activePage).toHaveURL(/\/dashboard$/);
    await expect(activePage.locator("html")).toHaveAttribute("lang", "ar");
    await expect(activePage.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(activePage.getByRole("heading", { name: `${account.name}'s workspace` })).toBeVisible();
    await expect(activePage.getByRole("heading", { name: "ابدأ بخطوات بسيطة" })).toBeVisible();
    await expect(activePage.getByRole("link", { name: "إضافة أول عميل" })).toBeVisible();
    await expect(activePage.getByText("أنشئ فاتورة عندما يحين وقت تحصيل مستحقات العميل.")).toBeVisible();
    await expect(activePage.getByText("سجّل مصروفات العمل لتنظيم التكاليف.")).toBeVisible();

    const customerName = `First customer ${suffix}`;
    await activePage.getByRole("link", { name: "إضافة أول عميل" }).click();
    await activePage.getByRole("button", { name: "Add customer" }).click();
    await activePage.getByRole("dialog").getByLabel("Full name *").fill(customerName);
    await activePage.getByRole("dialog").getByRole("button", { name: "Save customer" }).click();
    const customerResponse = await activePage.request.get(`${apiUrl}/api/customers`);
    expect(customerResponse.ok(), "The first customer should be persisted for the new account").toBeTruthy();
    const customers = (await customerResponse.json()).customers as Array<{ id: string; name: string }>;
    const customer = customers.find((item) => item.name === customerName);
    if (!customer) throw new Error("The new user's first customer was not persisted.");

    await activePage.goto("/dashboard");
    await expect(activePage.getByText("اكتملت 1 من 3 خطوات")).toBeVisible();
    await activePage.getByRole("link", { name: "إنشاء أول صفقة" }).click();
    await activePage.getByRole("button", { name: "Pipeline board" }).click();
    await activePage.getByRole("button", { name: /New deal/i }).first().click();
    const dealDialog = activePage.getByRole("dialog");
    const dealTitle = `First deal ${suffix}`;
    await dealDialog.getByLabel("Deal title").fill(dealTitle);
    await dealDialog.getByLabel("Customer (optional)").selectOption(customer.id);
    await dealDialog.getByLabel("Deal value").fill("125");
    await dealDialog.getByRole("button", { name: "Save deal" }).click();
    const dealResponse = await activePage.request.get(`${apiUrl}/api/deals`);
    expect(dealResponse.ok(), "The first deal should be persisted for the new account").toBeTruthy();
    const deals = (await dealResponse.json()).deals as Array<{ title: string; customerId: string }>;
    expect(deals.some((deal) => deal.title === dealTitle && deal.customerId === customer.id)).toBeTruthy();

    await activePage.goto("/dashboard");
    await expect(activePage.getByText("اكتملت 2 من 3 خطوات")).toBeVisible();
    await activePage.getByRole("link", { name: "إنشاء مهمة" }).click();
    await activePage.getByRole("button", { name: /New task/ }).click();
    const taskTitle = `First follow-up ${suffix}`;
    await activePage.getByPlaceholder("What needs to get done?").fill(taskTitle);
    const taskCustomer = activePage.getByLabel("Customer");
    await expect(taskCustomer.locator(`option[value="${customer.id}"]`)).toHaveCount(1);
    await taskCustomer.selectOption(customer.id);
    await activePage.getByRole("button", { name: "Save task" }).click();
    const taskResponse = await activePage.request.get(`${apiUrl}/api/tasks?page=1&pageSize=100`);
    expect(taskResponse.ok(), "The first follow-up task should be persisted for the new account").toBeTruthy();
    const tasks = (await taskResponse.json()).tasks as Array<{ title: string; customerId: string }>;
    expect(tasks.some((task) => task.title === taskTitle && task.customerId === customer.id)).toBeTruthy();

    await activePage.goto("/dashboard");
    await expect(activePage.getByText("اكتملت 3 من 3 خطوات")).toBeVisible();
    const profileResponse = await activePage.request.get(`${apiUrl}/api/account/profile`);
    expect(profileResponse.ok(), "A newly registered account should persist and have an authenticated profile").toBeTruthy();
    expect((await profileResponse.json()).profile).toMatchObject({
      name: account.name,
      email: account.email,
      username: account.username,
    });
  });

  test("creates a customer and records an interaction in Customer 360", async () => {
    const customerName = `UI Customer ${suffix}`;
    await activePage.goto("/customers");
    await expect(activePage.getByRole("heading", { name: "Customers", exact: true })).toBeVisible();
    await activePage.getByRole("button", { name: "Add customer" }).click();
    await activePage.getByPlaceholder("e.g. Maya Hassan").fill(customerName);
    await activePage.getByRole("button", { name: "Save customer" }).click();

    await activePage.getByRole("link", { name: new RegExp(customerName) }).click();
    await expect(activePage.getByRole("heading", { name: customerName })).toBeVisible();
    await activePage.getByRole("button", { name: "Notes & Files" }).click();
    await activePage.getByPlaceholder("e.g. Follow-up call").fill(`E2E activity ${suffix}`);
    await activePage.getByPlaceholder("Record the important details...").fill("Integration workflow activity.");
    await activePage.getByRole("button", { name: "Save activity" }).click();
    await expect(activePage.getByText(`E2E activity ${suffix}`)).toBeVisible();
    await activePage.goto("/dashboard");
    await expect(activePage.getByRole("link", { name: new RegExp(customerName) })).toBeVisible();
  });

  test("completes critical workspace journeys through the UI and verifies persisted records", async () => {
    test.setTimeout(120_000);

    await activeContext.clearCookies();
    await activePage.goto("/authPages/sign-in");
    await activePage.getByLabel("Email address").fill(owner.email);
    await activePage.getByLabel("Password", { exact: true }).fill(owner.password);
    await activePage.getByRole("button", { name: "Sign In" }).click();
    await expect(activePage).toHaveURL(/\/dashboard$/);
    await expect(activePage.getByRole("heading", { name: `${owner.name}'s workspace` })).toBeVisible();

    const customerName = `UI Journey ${suffix}`;
    const editedCustomerName = `${customerName} Updated`;
    await activePage.goto("/customers");
    await activePage.getByRole("button", { name: "Add customer" }).click();
    const customerDialog = activePage.getByRole("dialog");
    await customerDialog.getByLabel("Full name *").fill(customerName);
    await customerDialog.getByRole("button", { name: "Save customer" }).click();
    await expect(activePage.getByRole("link", { name: new RegExp(customerName) })).toBeVisible();
    await activePage.getByRole("button", { name: `Edit ${customerName}` }).click();
    await activePage.getByRole("dialog").getByLabel("Full name *").fill(editedCustomerName);
    await activePage.getByRole("dialog").getByRole("button", { name: "Save customer" }).click();
    await expect(activePage.getByRole("link", { name: new RegExp(editedCustomerName) })).toBeVisible();
    const savedCustomersResponse = await ownerApi.get("/api/customers");
    expect(savedCustomersResponse.ok(), "The edited customer should be available to the test account").toBeTruthy();
    const savedCustomers = (await savedCustomersResponse.json()).customers as Array<{ id: string; name: string }>;
    const savedCustomer = savedCustomers.find((customer) => customer.name === editedCustomerName);
    if (!savedCustomer) throw new Error("The customer must be saved before it can be linked to other records.");

    const pipelinesResponse = await ownerApi.get("/api/pipelines");
    expect(pipelinesResponse.ok(), "The test account must have a default sales pipeline").toBeTruthy();
    const pipelines = (await pipelinesResponse.json()).pipelines as Array<{
      isDefault: boolean;
      stages: Array<{ id: string; name: string; isWon: boolean; isLost: boolean }>;
    }>;
    const stages = pipelines.find((pipeline) => pipeline.isDefault)?.stages ?? [];
    const openStages = stages.filter((stage) => !stage.isWon && !stage.isLost);
    expect(openStages.length, "The default pipeline must contain at least two open stages").toBeGreaterThanOrEqual(2);
    const nextStage = openStages[1];
    if (!nextStage) throw new Error("The default pipeline does not provide a second open stage.");
    const dealTitle = `UI Deal ${suffix}`;
    await activePage.goto("/sales");
    await activePage.getByRole("button", { name: "Pipeline board" }).click();
    await activePage.getByRole("button", { name: /New deal/i }).click();
    const dealDialog = activePage.getByRole("dialog");
    await dealDialog.getByLabel("Deal title").fill(dealTitle);
    await dealDialog.getByLabel("Customer (optional)").selectOption(savedCustomer.id);
    await dealDialog.getByLabel("Deal value").fill("1450.00");
    await dealDialog.getByRole("button", { name: "Save deal" }).click();
    const dealStage = activePage.getByLabel(`Move ${dealTitle} to stage`);
    await expect(dealStage).toBeVisible();
    await dealStage.selectOption(nextStage.id);
    await expect(dealStage).toHaveValue(nextStage.id);

    const taskTitle = `UI Task ${suffix}`;
    await activePage.goto("/tasks");
    await activePage.getByRole("button", { name: /New task/i }).click();
    await activePage.getByLabel("Title *").fill(taskTitle);
    await activePage.getByLabel("Customer").selectOption(savedCustomer.id);
    await activePage.getByRole("button", { name: "Save task" }).click();
    await expect(activePage.getByText(taskTitle)).toBeVisible();

    const appointmentTitle = `UI Appointment ${suffix}`;
    const appointmentStart = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    appointmentStart.setUTCHours(12, 0, 0, 0);
    const appointmentEnd = new Date(appointmentStart.getTime() + 60 * 60 * 1000);
    const utcDateTime = (date: Date) => date.toISOString().slice(0, 16);
    const availability = await ownerApi.put("/api/appointments/availability", {
      data: {
        timezone: "UTC",
        config: {
          week: Object.fromEntries(
            Array.from({ length: 7 }, (_, day) => [String(day), [{ start: "09:00", end: "17:00" }]]),
          ),
          breaks: {},
          duration: 60,
          bufferMinutes: 0,
          minimumNoticeMinutes: 0,
          maximumAdvanceDays: 365,
        },
      },
    });
    expect(availability.ok(), "The test account's schedule must allow the E2E appointment").toBeTruthy();
    await activePage.goto("/appointments");
    await activePage.getByRole("button", { name: /New appointment/i }).click();
    const appointmentDialog = activePage.getByRole("dialog");
    await appointmentDialog.getByLabel("Title *").fill(appointmentTitle);
    await appointmentDialog.getByLabel("Starts *").fill(utcDateTime(appointmentStart));
    await appointmentDialog.getByLabel("Ends *").fill(utcDateTime(appointmentEnd));
    await appointmentDialog.getByLabel("Timezone").fill("UTC");
    await appointmentDialog.getByLabel("Customer").selectOption(savedCustomer.id);
    await appointmentDialog.getByRole("button", { name: "Create appointment" }).click();
    await expect(activePage.getByText(appointmentTitle)).toBeVisible();

    const invoiceDescription = `UI Service ${suffix}`;
    await activePage.goto("/invoices");
    await activePage.getByRole("button", { name: "New invoice" }).click();
    const invoiceDialog = activePage.getByRole("dialog");
    await invoiceDialog.getByLabel("Customer").selectOption(savedCustomer.id);
    await invoiceDialog.getByLabel("Description *").fill(invoiceDescription);
    await invoiceDialog.getByLabel("Qty *").fill("2");
    await invoiceDialog.getByLabel(/Unit price/).fill("325");
    await invoiceDialog.getByRole("button", { name: "Save invoice" }).click();
    await expect(invoiceDialog).toHaveCount(0);

    const expenseTitle = `UI Expense ${suffix}`;
    await activePage.goto("/expenses");
    await activePage.getByRole("button", { name: "New expense" }).click();
    const expenseDialog = activePage.getByRole("dialog");
    await expenseDialog.getByLabel("Title *").fill(expenseTitle);
    await expenseDialog.getByLabel("Description *").fill("A recurring operating cost recorded for E2E validation.");
    await expenseDialog.getByLabel("Amount *").fill("48.25");
    await expenseDialog.getByLabel("Expense date *").fill(new Date().toISOString().slice(0, 10));
    await expenseDialog.getByRole("button", { name: "Save expense" }).click();
    await expect(activePage.getByText(expenseTitle)).toBeVisible();

    const readItems = async (path: string, key: string) => {
      const response = await ownerApi.get(path);
      expect(response.ok(), `${path} should return persisted records to the authenticated test account`).toBeTruthy();
      const body = await response.json() as Record<string, unknown>;
      expect(Array.isArray(body[key]), `${path} should return a ${key} array`).toBeTruthy();
      return body[key] as Array<Record<string, unknown>>;
    };
    const customers = await readItems("/api/customers", "customers");
    expect(customers, "The edited customer should be persisted").toContainEqual(
      expect.objectContaining({ name: editedCustomerName }),
    );
    const deals = await readItems("/api/deals", "deals");
    expect(deals, "The deal should be persisted with its customer and changed stage").toContainEqual(
      expect.objectContaining({
        title: dealTitle,
        customerId: savedCustomer.id,
        stageId: nextStage.id,
      }),
    );
    const tasks = await readItems("/api/tasks", "tasks");
    expect(tasks, "The customer-linked task should be persisted").toContainEqual(
      expect.objectContaining({ title: taskTitle, customerId: savedCustomer.id }),
    );
    const appointments = await readItems("/api/appointments", "appointments");
    expect(appointments, "The customer-linked appointment should be persisted").toContainEqual(
      expect.objectContaining({ title: appointmentTitle, customerId: savedCustomer.id }),
    );
    const invoices = await readItems("/api/invoices", "invoices");
    expect(invoices, "The customer invoice and its line item should be persisted").toContainEqual(
      expect.objectContaining({
        customerId: savedCustomer.id,
        items: expect.arrayContaining([expect.objectContaining({ description: invoiceDescription })]),
      }),
    );
    const expenses = await readItems("/api/expenses", "expenses");
    expect(expenses, "The expense should be persisted with the submitted amount").toContainEqual(
      expect.objectContaining({ title: expenseTitle, amount: "48.25" }),
    );

    await activePage.goto("/dashboard");
    await expect(activePage.getByRole("heading", { name: `${owner.name}'s workspace` })).toBeVisible();
    await expect(activePage.getByRole("heading", { name: "Recent customers" })).toBeVisible();
    await expect(activePage.getByRole("link", { name: new RegExp(editedCustomerName) })).toBeVisible();
    await expect(activePage.getByRole("heading", { name: "Tasks to focus on" })).toBeVisible();
    await expect(activePage.getByText(taskTitle)).toBeVisible();

    await activePage.goto("/sales");
    await activePage.getByRole("button", { name: "Sign out" }).click();
    await expect(activePage).toHaveURL(/\/authPages\/sign-in(?:\?.*)?$/);
    await activePage.goto("/customers");
    await expect(activePage).toHaveURL(/\/authPages\/sign-in(?:\?.*)?$/);
    const unauthenticatedProfile = await activePage.request.get(`${apiUrl}/api/account/profile`);
    expect(unauthenticatedProfile.status(), "Logging out must invalidate the browser's authenticated session").toBe(401);
  });

  test("shows the account deletion danger zone and requires explicit confirmation", async () => {
    await activePage.goto("/settings");
    await activePage.getByRole("button", { name: "Account information" }).click();
    await expect(activePage.getByText("Danger zone")).toBeVisible();
    await activePage.getByRole("button", { name: "Delete account permanently" }).click();

    const dialog = activePage.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Confirm permanent deletion" })).toBeVisible();
    const submit = dialog.getByRole("button", { name: "Permanently delete my account" });
    await expect(submit).toBeDisabled();
    await dialog.getByLabel("Current password").fill(owner.password);
    await dialog.getByLabel(/Type DELETE to confirm/).fill("DELETE");
    await expect(submit).toBeEnabled();
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toHaveCount(0);
  });
});
