/** @odoo-module */
import { patch } from "@web/core/utils/patch";
import { PaymentScreen } from "@point_of_sale/app/screens/payment_screen/payment_screen";
import { useState, onMounted } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";
import { Order } from '@point_of_sale/app/store/models';

patch(PaymentScreen.prototype, {
    setup() {
        super.setup();
        this.orm = useService("orm");
        this.state = useState({
            currencies: [],
            current_currency: { rate: 1, display_name: '', symbol: '', rate_string: '' },
            currency_id: null,
            showCurrencyContainer: false,
            showConversion: false,
            inputError: false,
            inputAmount: 0,
            convertedTotal: 0
        });
        
        onMounted(async () => {
            await this.load_currencies();
            this.enable_multi_currency();
        });
    },

    async load_currencies() {
        try {
            const currencies = await this.orm.call(
                "res.currency",
                "search_read",
                [],
                {
                    fields: ["id", "name", "symbol", "rate"],
                    domain: [["id", "in", this.pos.config.currency_ids]],
                }
            );
            
            this.state.currencies = currencies.map(currency => ({
                id: currency.id,
                display_name: currency.name,
                symbol: currency.symbol,
                rate: currency.rate,
                rate_string: `1 ${this.pos.currency.name} = ${currency.rate} ${currency.name}`
            }));
        } catch (error) {
            console.error("Error loading currencies:", error);
            this.state.currencies = [];
        }
    },

    enable_multi_currency() {
        if (!this.pos.config.enable_multicurrency) {
            this.state.showCurrencyContainer = false;
        }
    },

    show_options() {
        this.state.showCurrencyContainer = !this.state.showCurrencyContainer;
        this.state.showConversion = false;
        this.state.inputAmount = 0;
    },

    compute_currency(ev) {
        const selectedId = parseInt(ev.target.value);
        if (!selectedId) {
            this.state.showConversion = false;
            return;
        }
        
        this.state.currency_id = selectedId;
        this.state.current_currency = this.state.currencies.find(
            item => item.id === this.state.currency_id
        );
        
        if (this.state.current_currency) {
            this.state.showConversion = true;
            
            const totalValue = this.currentOrder.get_due();
            this.state.convertedTotal = (this.state.current_currency.rate * totalValue).toFixed(2);
        }
    },

    async multi_currency_payment_line() {
        if (!this.pos.config.enable_multicurrency || !this.state.current_currency) return;
        
        const amountVal = parseFloat(this.state.inputAmount);
        if (isNaN(amountVal) ){
            this.state.inputError = true;
            return;
        }
        
        const due = this.currentOrder.get_due();
        if (due > 0) {
            const paymentMethod = this.pos.payment_methods.find(
                method => method.type === 'cash'
            ) || this.pos.payment_methods[0];
            
            if (paymentMethod) {
                this.addNewPaymentLine(paymentMethod);
             
                
                const updateAmount = amountVal / this.state.current_currency.rate;
                await this.selectedPaymentLine.set_amount(updateAmount);
                
                this.selectedPaymentLine.converted_currency = {
                    name: this.state.current_currency.display_name,
                    symbol: this.state.current_currency.symbol,
                    amount: amountVal
                };

                this.state.convertedTotal = (this.state.current_currency.rate * this.currentOrder.get_due()).toFixed(2);
                this.state.inputAmount = 0;
                this.state.inputError = false;
            }
        }
    },

    deletePaymentLine(cid) {
        super.deletePaymentLine(cid);
        const totalValue = this.currentOrder.get_due();
        this.state.convertedTotal = (this.state.current_currency.rate * totalValue).toFixed(2);
        this.state.inputAmount = 0;
    },

    _updateSelectedPaymentline() {
        super._updateSelectedPaymentline(...arguments);
        if (!this.pos.config.enable_multicurrency || 
            !this.selectedPaymentLine || 
            !this.state.current_currency) return;
        
        const changeAmount = this.selectedPaymentLine.amount * this.state.current_currency.rate;
        console.log(changeAmount)
        this.selectedPaymentLine.converted_currency = {
            name: this.state.current_currency.display_name,
            symbol: this.state.current_currency.symbol,
            amount: changeAmount
        };
    }
});
patch(Order.prototype, {
    export_for_printing() {
        const result = super.export_for_printing(...arguments);
        
        if (result.paymentlines) {
            result.paymentlines = result.paymentlines.map((line, index) => {
                const originalLine = this.paymentlines[index];
                return {
                    ...line,
                    converted_currency: originalLine.converted_currency
                };
            });
        }
        
        return result;
    },
});