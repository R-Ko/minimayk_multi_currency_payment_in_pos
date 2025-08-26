/** @odoo-module **/
import { patch } from '@web/core/utils/patch';
import { PosStore } from '@point_of_sale/app/store/pos_store';

patch(PosStore.prototype, {
    _getCreateOrderContext(orders, options) {
        const orderContext = this.context || {};
        if (options.printedOrders !== undefined) {
            orderContext.is_receipt_printed = options.printedOrders;
        }
        return orderContext;
    },
    async _save_to_server(orders, options) {
        if (!this.syncingOrderss) {
            this.syncingOrderss = new Set();
        }
        if(orders.length > 0){
            for (let i = 0, len = orders[0].data.statement_ids.length; i < len; i++){
                if (this.orders[0].paymentlines[i]){
                    if(this.orders[0].paymentlines[i].converted_currency){
                        orders[0].data.statement_ids[i][2].currency_amount = this.orders[0].paymentlines[i].converted_currency.amount
                        orders[0].data.statement_ids[i][2].payment_currency = this.orders[0].paymentlines[i].converted_currency.name
                    }else{
                        orders[0].data.statement_ids[i][2].currency_amount = ""
                        orders[0].data.statement_ids[i][2].payment_currency = ""
                    }
                }
            }
        }
        if (!orders || !orders.length) {
            return Promise.resolve([]);
        }
        options = options || {};
        for (const order of orders) {
            order.to_invoice = options.to_invoice || false;
        }
        const orm = options.to_invoice ? this.orm : this.orm.silent;
        try {
            const serverIds = await orm.call(
                "pos.order",
                "create_from_ui",
                [orders, options.draft || false],
                {
                    context: this._getCreateOrderContext(orders, options),
                }
            );

            const orderToRemove = serverIds.map((sid) => sid.pos_reference.split(" ")[1]);
            for (const serverId of serverIds) {
                const order = this.env.services.pos.orders.find(
                    (order) => order.name === serverId.pos_reference
                );

                if (order) {
                    order.server_id = serverId.id;
                }
            }

            for (const order_id of orderToRemove) {
                this.db.remove_order(order_id);
            }

            this.failed = false;
            return serverIds;
        } catch (error) {
            console.warn("Failed to send orders:", orders);
            if (error.code === 200) {
                // Business Logic Error, not a connection problem
                // Hide error if already shown before ...
                if ((!this.failed || options.show_error) && !options.to_invoice) {
                    this.failed = error;
                    throw error;
                }
            }
            throw error;
        }
    },
});
