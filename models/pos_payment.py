from odoo import fields, models


class PosPayment(models.Model):
    """Adding currency symbol and amount."""
    _inherit = 'pos.payment'

    payment_currency = fields.Char(string='Payment Currency',
                                   help='Currency in POS settings.')
    currency_amount = fields.Float(string='Currency Amount',
                                   help='Currency amount settings.')
