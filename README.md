# SignalReplicator

**Your Telegram group, your broker, automatic.**

SignalReplicator reads the signals posted in the Telegram channels you choose and
places them in your own broker account, without you doing anything.

👉 **[signalreplicator.com](https://signalreplicator.com)** · [English](https://signalreplicator.com/en.html) · [Español](https://signalreplicator.com/)

---

## What it does

It reads the text of the signal — symbol, direction, entry, stop loss and several
take profits — however each channel happens to write it, in five languages
(ES / EN / FR / DE / PT). Then it manages the trade: break-even, trailing stop,
partial closes, and the close orders the channel sends afterwards. Every channel
can have its own risk settings.

Every signal is logged with the time it arrived and the time your broker executed
it, so you can check it yourself in your panel.

## How it runs

It runs on our servers, 24 hours a day, so your computer does not need to be on.
It works with **MetaTrader 4 and MetaTrader 5**, and costs **€35 a month** with the
broker connection included.

It comes with **7 days free**. You enter your card or PayPal when you start,
nothing is charged during those 7 days, and you can cancel from your account at
any time.

## About your credentials

You enter your broker account number and your main password in our panel. They
travel encrypted and we pass them **once** to the connection provider that keeps
your MetaTrader logged in. That provider stores them, encrypted, because that is
the only way anything can trade on your behalf. **We do not store your broker
password, and it never appears in our logs.** The connection is ours and we pay
for it, so you do not sign up anywhere else and you do not give a card to anyone
but us.

Those credentials let the account trade; they cannot withdraw money. Brokers keep
withdrawals behind a separate login.

Your Telegram connects the same way as signing in on a new phone: your number and
the code you receive. The session is **read-only by design** — we never send,
reply or post anything from your account, and we never enter chats you have not
chosen. It shows up in your own Telegram under Settings › Devices, and you can
close it yourself whenever you like.

## What we do not do

- **We are not a signal provider.** You choose the channels. We copy what they
  post, exactly as they post it.
- **We never touch your money.** It stays in your broker account, under your
  control.
- **We do not guarantee results.** The outcome depends on the channel you pick,
  on your broker and on the market. Nobody can promise you a profit.
- **We do not read signals inside images.** The parser reads text. If a channel
  posts a screenshot or a sticker, we tell you so you can act on it yourself.

## Support

[@SignalReplicatorSupport_bot](https://t.me/SignalReplicatorSupport_bot) ·
signalreplicatorsupport@gmail.com — you write, and the person who built the tool
answers.

## About this repository

This repository holds the **public website** at signalreplicator.com, published
with GitHub Pages. The trading engine and the cloud backend are not here.

---

CFD trading carries a risk of loss. Signals are informational and do not
constitute financial advice.

© 2026 SignalReplicator · Sergio García Santos · León, Spain ·
[Terms](https://signalreplicator.com/terms.html) ·
[Privacy](https://signalreplicator.com/privacy.html) ·
[Refunds](https://signalreplicator.com/refunds.html)
