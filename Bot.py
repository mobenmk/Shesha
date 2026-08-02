from telegram import InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, CallbackQueryHandler

TOKEN = "8889676983:AAEGtrQ-HRIQrU6EObCbcgQPpcSkLGQlpK4"  # توکنی که از BotFather گرفتی رو اینجا بذار

async def start(update, context):
    await update.message.reply_text("سلام! منو به کانالت اضافه کن و ادمین کن.")

async def glass_link(update, context):
    # گرفتن متن و لینک از دستور
    if not context.args or len(context.args) < 2:
        await update.message.reply_text("دستور: /glass \"متن دکمه\" \"لینک\"")
        return
    
    text = " ".join(context.args[:-1])  # متن دکمه
    url = context.args[-1]  # لینک
    
    keyboard = [[InlineKeyboardButton(text, url=url, callback_data="click")]]
    reply_markup = InlineKeyboardMarkup(keyboard)
    
    await update.message.reply_text("لینک شیشه‌ای:", reply_markup=reply_markup)

async def button_click(update, context):
    query = update.callback_query
    await query.answer("متن دلخواه شما اینجا قرار میگیره!")

def main():
    app = Application.builder().token(TOKEN).build()
    
    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("glass", glass_link))
    app.add_handler(CallbackQueryHandler(button_click))
    
    print("ربات روشن شد...")
    app.run_polling()

if __name__ == "__main__":
    main()
