---
sidebar_position: 1
title: Create an agency account
---

# Create an agency account

A tour agency signs up once to start publishing tours. Sign-up has two steps: enter the agency's business details, then confirm the business email with a code. Collecting the registered address, PAN and (where the agency has one) GSTIN up front means every agency on Travel Ninja is a real, identifiable business, so guests can trust who they're booking with.

**Who uses it:** the agency owner or the person setting Travel Ninja up for the agency · **Where to find it:** **Create an account** on the sign-in page

![The Create your agency account form, with the agency, contact, address, PAN, GSTIN and password fields](/img/screens/getting-started/create-account.png)

## The sign-up flow

```mermaid
flowchart TD
  A[Fill in Create your agency account] --> B{Details pass the checks?}
  B -- No --> A
  B -- Yes --> C[Enter the 6-digit code sent to the business email]
  C --> D{Code correct?}
  D -- No --> C
  D -- Yes --> E[Account created: go to Sign in]
  C -. More than 15 minutes .-> A
```

## Step 1: Enter the agency's details

1. On the sign-in page, click **Create an account**.
2. Fill in the form. Every field is required except **GSTIN**:

   | Field                                 | What to enter                                                                                              |
   | ------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
   | **Agency name**                       | The agency's trading name, as guests should see it                                                         |
   | **Contact person's name**             | The full name of the person responsible for the account                                                    |
   | **Business email**                    | The agency's work email. The verification code and password-reset links go here.                           |
   | **Mobile number**                     | The agency's 10-digit Indian mobile number. **+91** is shown in the box; don't type it.                    |
   | **Address**                           | The agency's registered address: house or flat number, building, street, area and landmark                 |
   | **State** and **District**            | Pick the state first; the **District** list then shows that state's districts                              |
   | **City** and **PIN code**             | The city or town, and the 6-digit PIN code                                                                 |
   | **PAN**                               | The agency's 10-character PAN, for example **ABCDE1234F**. Small letters are turned into capitals for you. |
   | **Name as on PAN**                    | The name exactly as printed on the PAN card                                                                |
   | **GSTIN**                             | Optional. The 15-character GST number, if the agency is GST-registered                                     |
   | **Password** and **Confirm password** | A password for signing in, typed twice                                                                     |

3. Tick **I agree to the Terms of Service and Privacy Policy**.
4. Click **Create account**.

If something is missing or wrong, the form shows a red message under that field and nothing is sent. Once the details are accepted, you move straight on to verifying the email.

## Step 2: Verify the business email

![Verify your email: a 6-digit code entry with Verify and continue and Resend code](/img/screens/getting-started/verify-email.png)

1. Check the business email inbox for a 6-digit code from Travel Ninja.
2. Type the code into the six boxes.
3. Click **Verify and continue**.

When the code is accepted, a green **Account created successfully** message appears and you're taken to the [sign-in page](./sign-in.md).

Typed the wrong email? Click **Change email** to go back to the form.

## Didn't receive a code?

Click **Resend code** under **Didn't receive a code?**. A new code is sent and the message **A new code is on its way.** appears. You can ask again after 60 seconds; until then the page shows a countdown (**Resend code in 59s**).

## Business rules

- All fields are required except **GSTIN**, and the terms must be accepted.
- **Agency name**, **Contact person's name** and **Name as on PAN** can be up to 100 characters; **Address** up to 200; **City** up to 50.
- The **Business email** must look like a real email address (for example `name@agency.com`).
- The **Mobile number** is a 10-digit Indian number, digits only.
- The **PIN code** has 6 digits and can't start with 0.
- The **PAN** is 5 letters, 4 digits and a letter (for example **ABCDE1234F**).
- A **GSTIN**, when given, has 15 characters and must contain the PAN entered above (characters 3 to 12 of a GSTIN are its holder's PAN).
- The **Password** needs at least 8 characters, with an uppercase letter, a lowercase letter, a number and a symbol. **Confirm password** must match it.
- Only the business email is verified. The mobile number is not.
- The code has 6 digits and must be entered within **15 minutes** of submitting the form. After that, sign-up starts again from the form.
- A new code can be requested once every 60 seconds.

## Messages you might see

| Message                                                               | What it means                                                                                                            | What to do                    |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------- |
| **Agency name is required** (and similar under each field)            | A required field is empty                                                                                                | Fill it in                    |
| **Please select a state** / **Please select a district**              | The state or district wasn't picked                                                                                      | Pick one                      |
| **Invalid email address**                                             | The email isn't in a valid format                                                                                        | Check for typos               |
| **Mobile number must contain only numbers**                           | Spaces, dashes or letters were typed                                                                                     | Enter digits only             |
| **Mobile number must be 10 digits**                                   | The number is too short                                                                                                  | Check the number              |
| **Enter a 6-digit PIN code**                                          | The PIN code is the wrong length or starts with 0                                                                        | Check the PIN code            |
| **Enter a valid 10-character PAN, e.g. ABCDE1234F**                   | The PAN isn't in the right format                                                                                        | Check it against the PAN card |
| **Enter a valid 15-character GSTIN**                                  | The GSTIN isn't in the right format                                                                                      | Check it, or leave it empty   |
| **GSTIN doesn't match the PAN above**                                 | The GSTIN belongs to a different PAN                                                                                     | Check both numbers            |
| **Password must contain at least one uppercase letter** (and similar) | The password doesn't meet a rule                                                                                         | Add what's missing            |
| **Passwords do not match**                                            | The two password boxes differ                                                                                            | Retype them                   |
| **You must accept the terms**                                         | The terms box isn't ticked                                                                                               | Tick it                       |
| **Enter all 6 digits of the code.**                                   | The code is incomplete                                                                                                   | Type all six digits           |
| **Error!** with a reason                                              | Travel Ninja couldn't accept the details or the code (for example, the email is already registered or the code is wrong) | Follow the reason given       |
| **Your verification session has expired. Please start again.**        | More than 15 minutes passed                                                                                              | Fill in the form again        |

## Known limitations

- The text under the form's heading still says you'll verify your email **and mobile** next. Only the email is verified.

## Related pages

- [Sign in and out](./sign-in.md)
- [Reset a forgotten password](./reset-password.md)
- [Agency profile](../user-guide/agency-profile.md): where the agency's details can be completed and changed later

## Things to check when testing

- [ ] Submit the form empty: every field except **GSTIN** shows its message and nothing is sent.
- [ ] The mobile box shows **+91** and takes 10 digits only.
- [ ] **District** stays unavailable until a **State** is picked, then lists that state's districts.
- [ ] A PIN code starting with 0, or with fewer than 6 digits, shows **Enter a 6-digit PIN code**.
- [ ] A PAN typed in small letters is accepted and shown in capitals; a wrongly shaped PAN is refused.
- [ ] Leaving **GSTIN** empty is fine; a GSTIN for a different PAN shows **GSTIN doesn't match the PAN above**.
- [ ] Each password rule (length, uppercase, lowercase, number, symbol) blocks the form when it isn't met.
- [ ] Different passwords show **Passwords do not match**.
- [ ] Submitting a valid form opens **Verify your email**, showing the email entered.
- [ ] A 5-digit code shows **Enter all 6 digits of the code.**
- [ ] A wrong code shows an **Error!** message and stays on the same step.
- [ ] **Resend code** shows **A new code is on its way.** and a 60-second countdown.
- [ ] A correct code shows **Account created successfully** and opens the sign-in page. No mobile code is asked for.
- [ ] **Change email** returns to the form.
- [ ] Waiting more than 15 minutes before entering the code sends you back to the form.
