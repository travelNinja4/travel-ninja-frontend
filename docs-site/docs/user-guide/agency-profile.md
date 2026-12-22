---
sidebar_position: 6
title: Agency profile
---

# Agency profile

The agency profile is the agency's public identity: the name, tagline, description and destinations guests see when they browse its tours, plus its contact details and address. A complete profile helps guests find the agency and trust it before they book.

**Who uses it:** the agency owner or whoever looks after the agency's public image · **Where to find it:** **Agency profile** in the side menu, under **Account**

![The Agency profile screen, filled in: Identity and Contact & address cards on the left, and a live preview of the agency's public card on the right](/img/screens/agency-profile/filled.png)

## What you can do here

- See how much of the profile is filled in, and what's still missing
- Write the agency's name, tagline, description and the destinations it serves
- Add a website and the agency's address
- Preview the agency's public card as guests will see it, while you type

## The screen

| Part                  | What it shows                                                                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Welcome banner**    | **Welcome to TravelNinja**, with how complete the profile is (for example **Profile 67% complete**, **4 of 6**) and a tip on what to add    |
| **Identity**          | **Logo**, **Profile banner**, **Agency name**, **Tagline**, **Description** and **Destinations served**                                     |
| **Contact & address** | **Email** and **Mobile number** from the registration (read-only), **Website**, **Address**, **State**, **District**, **City** and **PIN**  |
| **Preview**           | The agency's public card, updated as you type. Each empty part shows a prompt, such as **+ Add a tagline**; click it to jump to that field. |

On a computer, the preview sits in a column on the right; on a tablet or phone it's below the cards.

## How to complete the profile

1. Click **Agency profile** in the side menu.
2. Under **Identity**, fill in:
   - **Agency name**: the name guests see.
   - **Tagline**: one short line under the name, saying what makes your trips different.
   - **Description**: who you are, the kind of trips you run and what guests can expect.
   - **Destinations served**: the states or places you cover, separated by commas, for example _Karnataka, Kerala, Goa_.
3. Under **Contact & address**, add the **Website**, **Address**, **State** (then **District**), **City** and **PIN**.
4. Check the preview, then click **Save changes**. The message **Profile saved** appears.

You don't have to fill everything in at once: nothing is required, so a half-finished profile can be saved and completed later.

![The Agency profile screen for a new agency: empty fields and Add prompts in the preview](/img/screens/agency-profile/new-agency.png)

## Business rules

- No field is required. Filled fields are still checked.
- **Agency name** can be up to 100 characters, **Tagline** 60, **Description** 600 and **Destinations served** 200.
- **Website**, when given, must be a full link starting with `https://` (or `http://`).
- **PIN**, when given, has 6 digits.
- **Address** can be up to 200 characters and **City** up to 50.
- **Email** and **Mobile number** come from the agency's registration and can't be changed here. Contact support to change them.
- Clicking **Save changes** with nothing changed doesn't save again; it shows **No changes to save**.

## Messages you might see

| Message                                       | What it means                         | What to do                        |
| --------------------------------------------- | ------------------------------------- | --------------------------------- |
| **Profile saved**                             | The profile was saved                 | Nothing to do                     |
| **No changes to save**                        | Nothing changed since the last save   | Nothing to do                     |
| **Enter a full link, starting with https://** | The website isn't a full link         | Add `https://` and check the link |
| **Enter a 6-digit PIN code**                  | The PIN is the wrong length           | Check the PIN                     |
| **Error!** with a reason                      | Travel Ninja didn't accept the change | Follow the reason given           |

## Known limitations

- **Logo**, **Profile banner** and **District** can be filled in and previewed, but aren't saved yet: they're empty again the next time the screen opens.

## Related modules

- [Create an agency account](../getting-started/create-account.md): the email and mobile number shown here come from sign-up.
- [Finding your way around](./navigation.md): the agency name at the bottom of the side menu updates when you rename the agency here.
- [Tours](./tours.md): guests see this profile alongside the agency's tours.

## Things to check when testing

- [ ] A new agency sees empty fields, a low completion count and **+ Add** prompts in the preview.
- [ ] Typing in a field updates the preview straight away; clicking a **+ Add** prompt moves to the matching field.
- [ ] **Email** and **Mobile number** show the registration details and can't be edited.
- [ ] **District** stays unavailable until a **State** is picked.
- [ ] A website without `https://` shows **Enter a full link, starting with https://**; a 5-digit PIN shows **Enter a 6-digit PIN code**.
- [ ] **Save changes** shows **Profile saved**; saving again without changes shows **No changes to save**.
- [ ] After renaming the agency and saving, the side menu shows the new name.
- [ ] Reopening the screen shows the saved values.
