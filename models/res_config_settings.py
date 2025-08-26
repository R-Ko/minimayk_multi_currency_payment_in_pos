from odoo import api, fields, models


class ResConfigSettings(models.TransientModel):
    """Added boolean field and currency."""
    _inherit = 'res.config.settings'

    currency_ids = fields.Many2many('res.currency',
                                    string="Currencies",
                                    related="pos_config_id.currency_ids",
                                    readonly=False,
                                    help="The list of currencies supported by "
                                         "this Point of Sale configuration.")

    enable_currency = fields.Boolean(
        string="Enable Currency",
        compute="_compute_enable_currency",
        inverse="_inverse_enable_currency",
        help="Enable or disable currency for this POS configuration."
    )

    @api.onchange('enable_currency')
    def _onchange_value(self):
        """When enable the boolean field many2many currency field will
        display."""
        for rec in self:
            rec.pos_config_id.enable_multicurrency = rec.enable_currency


    @api.depends('pos_config_id')
    def _compute_enable_currency(self):
        for record in self:
            if record.pos_config_id:
                record.enable_currency = record.pos_config_id.enable_multicurrency
            else:
                record.enable_currency = False

    def _inverse_enable_currency(self):
        for record in self:
            if record.pos_config_id:
                record.pos_config_id.enable_multicurrency = record.enable_currency