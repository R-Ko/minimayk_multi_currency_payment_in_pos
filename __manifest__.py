
{
    'name': "POS Multi Currency Payment",
    'version': '17.1',
    'category': 'Point of Sale',
    'summary': "Este módulo nos permite realizar pagos en múltiples monedas en el módulo de punto de venta (POS) de Odoo 17.",
    'description': "Este módulo en Odoo 17 ofrece la opción de expandir sus capacidades, "
    "permitiendo a las empresas recibir pagos en diferentes monedas. "
    "Se requiere una variedad de ajustes y configuraciones para que el módulo de punto de venta (POS) se amplíe para admitir varias monedas, lo que permite a las empresas realizar transacciones en varias unidades monetarias sin problemas.",
    'author': 'TSolutions',
    'company': 'TSolutions',
    'maintainer': 'TSolutions',
    'website': 'https://www.tsolutionscompany.com',
    'depends': ['point_of_sale', 'account'],
    'data': [
        'views/res_config_settings_views.xml',
    ],
    'assets': {
        'point_of_sale._assets_pos': [
            'minimayk_multi_currency_payment_in_pos/static/xml/multicurrency_templates.xml',
            'minimayk_multi_currency_payment_in_pos/static/src/css/multi_currency_pos.css',
            'minimayk_multi_currency_payment_in_pos/static/src/js/pos_models.js',
            'minimayk_multi_currency_payment_in_pos/static/src/js/pos_multicurrency.js',
            'minimayk_multi_currency_payment_in_pos/static/src/js/backend_order.js',
        ],
    },
    'license': 'AGPL-3',
    'installable': True,
    'auto_install': False,
    'application': False,
}
