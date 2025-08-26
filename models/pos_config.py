from odoo import api, fields, models

class PosConfig(models.Model):
    _inherit = 'pos.config'
    
    currency_ids = fields.Many2many(
        'res.currency',
        string='Currency',
        help='Currency',
        compute= '_default_currency_ids'
    )
    
    enable_multicurrency = fields.Boolean(
        string='Enable multi currency',
        help='Enable the multi currency'
    )
    
    def _default_currency_ids(self):
        """Obtener monedas predeterminadas"""
        company = self.env.company
        currency_ids = [company.currency_id.id] if company.currency_id else []
        
        additional_currencies = self.env['res.currency'].search([
            ('active', '=', True),
            ('id', '!=', company.currency_id.id)
        ]).ids
        
        self.currency_ids= currency_ids + additional_currencies
