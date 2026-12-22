---
sidebar_position: 7
title: Settings
---

# Settings

Settings is where the agency keeps its account secure: it changes the account password and sees which devices are signed in. Changing the password signs out every other device, which is the quickest way to lock out anyone who shouldn't have access.

**Who uses it:** anyone who signs in to the agency account · **Where to find it:** **Settings** in the side menu, under **Account**

![The Settings screen: the Security card with the change password form, and the Active sessions table](/img/screens/settings/default.png)

## What you can do here

- Change the account password
- See the devices signed in to the account

## How to change the password

1. Click **Settings** in the side menu.
2. Under **Security**, enter your **Current password**.
3. Enter the **New password**, and type it again in **Confirm**.
4. Click **Update password**.

The message **Password updated. Your other devices have been signed out.** appears. You stay signed in on this device; everywhere else, the next action asks you to sign in again with the new password.

## Active sessions

The **Active sessions** table lists the devices signed in to the account:

| Column          | What it means                                                                  |
| --------------- | ------------------------------------------------------------------------------ |
| **Device**      | The browser and computer or phone. The device you're on is marked **Current**. |
| **Location**    | Roughly where the device is                                                    |
| **Last active** | When the device was last used                                                  |
| **Actions**     | **Revoke**, to sign that device out. The current device shows **—** instead.   |

When no other device is signed in, the table says **No other devices are signed in.**

## Business rules

- **Current password** is required.
- The **New password** needs at least 8 characters, with an uppercase letter, a lowercase letter, a number and a symbol: the same rules as at sign-up.
- The new password must be different from the current one.
- **Confirm** must match the new password.
- Changing the password signs out every other device.

## Messages you might see

| Message                                                               | What it means                              | What to do                       |
| --------------------------------------------------------------------- | ------------------------------------------ | -------------------------------- |
| **Current password is required**                                      | The current password box is empty          | Enter it                         |
| **Password must contain at least one uppercase letter** (and similar) | The new password doesn't meet a rule       | Add what's missing               |
| **New password must be different from the current one**               | The new and current passwords are the same | Choose a different password      |
| **Passwords don't match**                                             | **Confirm** differs from the new password  | Retype it                        |
| **Password updated. Your other devices have been signed out.**        | The password was changed                   | Use the new password from now on |
| **Error!** with a reason                                              | For example, the current password is wrong | Follow the reason given          |

## Known limitations

- The **Active sessions** table shows sample devices, not the account's real sessions, and **Revoke** doesn't sign anything out yet. To sign out every other device today, change the password.

## Related pages

- [Sign in and out](../getting-started/sign-in.md)
- [Reset a forgotten password](../getting-started/reset-password.md): when you can't sign in at all

## Things to check when testing

- [ ] Submitting the form empty shows a message under each field.
- [ ] Each password rule (length, uppercase, lowercase, number, symbol) blocks the form when it isn't met.
- [ ] The same password as the current one shows **New password must be different from the current one**.
- [ ] A different **Confirm** shows **Passwords don't match**.
- [ ] A wrong current password shows an **Error!** message and the password isn't changed.
- [ ] A valid change shows **Password updated. Your other devices have been signed out.**; another browser signed in to the account is signed out, and the new password works at sign-in.
- [ ] The current device shows **Current** and has no **Revoke** button.
