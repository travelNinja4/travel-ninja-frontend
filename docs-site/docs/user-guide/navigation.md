---
sidebar_position: 1
title: Finding your way around
---

# Finding your way around

Once signed in, every Travel Ninja screen shares the same frame: a side menu on the left to move between modules, and a header along the top that shows where you are.

**Who uses it:** everyone, on every screen

![The side menu, grouped into Operations and Account, with the agency name and Sign out at the bottom, and the page header showing Dashboard](/img/screens/overview/side-menu.png)

## The side menu

The menu groups the modules by what the agency is doing:

| Group          | Items                                                                                 |
| -------------- | ------------------------------------------------------------------------------------- |
| **Operations** | **Dashboard**, **Tours**, **Bookings**, **Customers**, **Calendar**, **Availability** |
| **Account**    | **Agency profile**, **Settings**                                                      |

The screen you're on is highlighted. The bottom of the menu shows the signed-in agency's name with its initials, and **Sign out**. When the agency renames itself on the [Agency profile](./agency-profile.md) screen, the new name appears here straight away.

### On different screen sizes

- **Computer:** the menu is open. Click the arrow at its top edge to shrink it to icons (**Collapse sidebar**), and again to open it (**Expand sidebar**).
- **Tablet:** the menu starts as a narrow strip of icons. Use the same arrow to open it.
- **Phone:** the menu is hidden. Tap the menu button (**Open navigation**) to slide it in, and close it when you've picked a screen.

### Menu items that are coming soon

**Calendar** and **Availability** are planned and don't have screens yet. Clicking them opens a **This trail doesn't exist** page with a **Back to dashboard** button. Messages, reviews, reports and billing are planned too, and will appear in the menu once their screens are built.

## The page header

- **Breadcrumb** (top left): your position, always starting from **Dashboard**, for example _Dashboard / Bookings / Tour bookings_. Click an earlier part to go back up. On a phone, only the last two parts are shown (_… / Bookings / Tour bookings_), so the way back is always there.
- **Moon / sun icon**: switches between light and dark mode. Travel Ninja remembers your choice on that device; until you pick one, it follows your device's setting.
- **Bell icon**: reserved for notifications. It doesn't open anything yet.

## Signing out

Click **Sign out** at the bottom of the side menu. You're returned to the sign-in page. See [Sign in and out](../getting-started/sign-in.md).

## Messages that pop up

When you save, publish, delete or something goes wrong, a short message appears in a card at the top right of the screen (across the top on a phone). Its icon and colour tell you what kind of message it is:

| Look               | Kind                                          | Example                    |
| ------------------ | --------------------------------------------- | -------------------------- |
| Green tick         | Something worked                              | **Tour published**         |
| Red cross          | Something went wrong; the message says what   | **Error!** with the reason |
| Amber warning sign | It worked, but something needs your attention | Some photos didn't upload  |
| Grey-blue _i_      | For your information                          | **No changes to save**     |

Messages close by themselves after a few seconds. Point at a message (or move to it with the keyboard) to keep it open while you read it, and click **×** to close it straight away. Screen readers read messages out as they appear.

## If you lose your internet connection

![You're offline! Please reconnect to the internet to continue. Waiting for connection...](/img/screens/overview/offline.png)

When the device goes offline, Travel Ninja replaces the screen with **You're offline!** and waits. Your screen comes back as soon as the connection returns.

## A page that doesn't exist

An old link or a mistyped address opens **This trail doesn't exist**. Click **Back to dashboard** to carry on.

## Known limitations

- The plan under the agency name always reads **Professional plan**, whatever plan the agency is on.

## Things to check when testing

- [ ] Each working menu item (**Dashboard**, **Tours**, **Bookings**, **Customers**, **Agency profile**, **Settings**) opens its screen and is highlighted.
- [ ] The bottom of the menu shows the signed-in agency's name and initials; renaming the agency on **Agency profile** updates it straight away.
- [ ] Coming-soon items open **This trail doesn't exist**, and **Back to dashboard** works.
- [ ] Collapse and expand the menu on a computer; check it starts as icons on a tablet and hidden on a phone.
- [ ] The breadcrumb matches the screen, and its earlier parts are clickable. A tour's details read _Dashboard / Tours / Tour details_ and its bookings _Dashboard / Bookings / Tour bookings_.
- [ ] On a phone, the breadcrumb shows the last two parts, and the first of them goes back up.
- [ ] Dark mode switches the whole app and is remembered after a page reload.
- [ ] Turning off the network shows **You're offline!**; turning it on brings the screen back.
- [ ] **Sign out** returns to the sign-in page.
- [ ] Messages appear top right on a computer and across the top on a phone, in the right colour for success, error, warning and information.
- [ ] A message closes by itself, stays open while the pointer is over it, and closes at once with **×**.
