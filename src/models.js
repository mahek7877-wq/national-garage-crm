// Car models and common variant/trim names per make (India market). Used as suggestions; free text is always allowed.
export const MODELS = {
  'Maruti Suzuki': ['Alto 800', 'Alto K10', 'S-Presso', 'Celerio', 'Wagon R', 'Swift', 'Dzire', 'Baleno', 'Ignis', 'Fronx', 'Brezza', 'Vitara Brezza', 'Ertiga', 'XL6', 'Ciaz', 'Grand Vitara', 'Jimny', 'Invicto', 'e Vitara', 'Eeco', 'S-Cross', 'Ritz', 'Zen Estilo', 'A-Star', 'Omni', 'Gypsy', 'Victoris'],
  Hyundai: ['Santro', 'Eon', 'i10', 'Grand i10', 'Grand i10 Nios', 'i20', 'i20 N Line', 'Aura', 'Xcent', 'Exter', 'Venue', 'Venue N Line', 'Verna', 'Creta', 'Creta N Line', 'Creta Electric', 'Alcazar', 'Tucson', 'Elantra', 'Kona Electric', 'Ioniq 5'],
  Tata: ['Tiago', 'Tiago NRG', 'Tiago EV', 'Tigor', 'Tigor EV', 'Altroz', 'Altroz Racer', 'Punch', 'Punch EV', 'Nexon', 'Nexon EV', 'Curvv', 'Curvv EV', 'Harrier', 'Harrier EV', 'Safari', 'Sierra', 'Indica', 'Indigo', 'Nano', 'Zest', 'Bolt', 'Hexa', 'Sumo'],
  Mahindra: ['Bolero', 'Bolero Neo', 'Scorpio Classic', 'Scorpio N', 'XUV 3XO', 'XUV300', 'XUV400 EV', 'XUV700', 'XUV 7XO', 'Thar', 'Thar Roxx', 'Marazzo', 'KUV100', 'TUV300', 'Alturas G4', 'BE 6', 'XEV 9e', 'Xylo', 'Quanto'],
  Honda: ['Amaze', 'City', 'City e:HEV', 'Elevate', 'Jazz', 'WR-V', 'Brio', 'Mobilio', 'BR-V', 'Civic', 'Accord', 'CR-V'],
  Toyota: ['Glanza', 'Urban Cruiser Taisor', 'Urban Cruiser Hyryder', 'Rumion', 'Innova', 'Innova Crysta', 'Innova Hycross', 'Fortuner', 'Fortuner Legender', 'Hilux', 'Camry', 'Corolla Altis', 'Etios', 'Etios Liva', 'Yaris', 'Vellfire', 'Land Cruiser'],
  Kia: ['Sonet', 'Seltos', 'Carens', 'Carens Clavis', 'Syros', 'Carnival', 'EV6', 'EV9'],
  Renault: ['Kwid', 'Triber', 'Kiger', 'Duster', 'Lodgy', 'Scala', 'Pulse'],
  Skoda: ['Kylaq', 'Kushaq', 'Slavia', 'Kodiaq', 'Octavia', 'Superb', 'Rapid', 'Laura', 'Fabia'],
  Volkswagen: ['Polo', 'Vento', 'Virtus', 'Taigun', 'Tiguan', 'Ameo', 'Jetta', 'Passat'],
  MG: ['Comet EV', 'Windsor EV', 'Astor', 'ZS EV', 'Hector', 'Hector Plus', 'Gloster'],
  Nissan: ['Magnite', 'Kicks', 'Sunny', 'Micra', 'Terrano', 'X-Trail'],
  Other: ['Ford EcoSport', 'Ford Figo', 'Ford Aspire', 'Ford Freestyle', 'Ford Endeavour', 'Chevrolet Beat', 'Chevrolet Spark', 'Chevrolet Cruze', 'Chevrolet Sail', 'Chevrolet Enjoy', 'Fiat Punto', 'Fiat Linea', 'Citroen C3', 'Citroen C3 Aircross', 'Citroen Basalt', 'Citroen eC3', 'BYD Atto 3', 'BYD Seal', 'BYD eMAX 7', 'Isuzu D-Max V-Cross', 'Force Gurkha'],
  BMW: ['2 Series Gran Coupe', '3 Series', '3 Series Gran Limousine', '320d', '330Li', 'M340i', '5 Series', '520d', '530Li', '6 Series GT', '7 Series', 'X1', 'X3', 'X4', 'X5', 'X7', 'Z4', 'i4', 'i5', 'i7', 'iX', 'iX1', 'M2', 'M4', 'M5', 'XM'],
  'Mercedes-Benz': ['A-Class Limousine', 'C-Class', 'C 200', 'C 220d', 'E-Class', 'E 200', 'E 220d', 'S-Class', 'CLA', 'GLA', 'GLB', 'GLC', 'GLC Coupe', 'GLE', 'GLE Coupe', 'GLS', 'G-Class', 'AMG GT', 'AMG C 43', 'EQA', 'EQB', 'EQE SUV', 'EQS', 'Maybach S-Class', 'Maybach GLS'],
  Audi: ['A3', 'A4', 'A6', 'A8 L', 'Q2', 'Q3', 'Q3 Sportback', 'Q5', 'Q7', 'Q8', 'e-tron', 'Q8 e-tron', 'e-tron GT', 'RS5', 'RS Q8', 'S5'],
  Jaguar: ['XE', 'XF', 'XJ', 'F-Pace', 'E-Pace', 'I-Pace', 'F-Type'],
  'Land Rover': ['Defender 90', 'Defender 110', 'Defender 130', 'Discovery', 'Discovery Sport', 'Range Rover', 'Range Rover Sport', 'Range Rover Velar', 'Range Rover Evoque', 'Freelander 2'],
  Volvo: ['XC40', 'XC40 Recharge', 'EX40', 'C40 Recharge', 'EC40', 'XC60', 'XC90', 'EX30', 'S60', 'S90', 'V40'],
  Lexus: ['ES 300h', 'NX 350h', 'RX 350h', 'RX 500h', 'LX 500d', 'LM 350h', 'LS 500h'],
  Porsche: ['Macan', 'Macan Electric', 'Cayenne', 'Cayenne Coupe', 'Panamera', 'Taycan', '911', '718 Cayman', '718 Boxster'],
  Mini: ['Cooper 3-Door', 'Cooper 5-Door', 'Cooper S', 'Cooper Convertible', 'Countryman', 'Countryman Electric', 'Cooper SE', 'John Cooper Works'],
  Jeep: ['Compass', 'Compass Trailhawk', 'Meridian', 'Wrangler', 'Grand Cherokee'],
}

const PREMIUM_TRIMS = ['Base', 'Standard', 'Premium', 'Premium Plus', 'Technology', 'Luxury Line', 'Sport Line', 'M Sport', 'M Sport Pro', 'Avantgarde', 'Progressive', 'AMG Line', 'Exclusive', 'Inscription', 'Ultimate', 'Plus', 'S', 'SE', 'HSE', 'R-Dynamic SE', 'R-Dynamic HSE', 'Autobiography', 'Black Edition', 'Limited', 'Model S', 'Overland', 'Trailhawk', 'Rubicon', 'Sahara']

export const VARIANTS = {
  'Maruti Suzuki': ['LXi', 'VXi', 'VXi (O)', 'ZXi', 'ZXi+', 'LDi', 'VDi', 'ZDi', 'ZDi+', 'Sigma', 'Delta', 'Delta+', 'Zeta', 'Zeta+', 'Alpha', 'Alpha+', 'Tour S', 'S-CNG', 'VXi CNG', 'ZXi CNG', 'AMT', 'AGS'],
  Hyundai: ['D-Lite', 'Era', 'Magna', 'Sportz', 'Asta', 'Asta (O)', 'E', 'EX', 'S', 'S (O)', 'S+', 'SX', 'SX (O)', 'SX Tech', 'SX (O) Knight', 'Executive', 'Prestige', 'Platinum', 'Signature', 'N6', 'N8', 'N10', 'CNG', 'DCT', 'IVT'],
  Tata: ['XE', 'XM', 'XT', 'XZ', 'XZ+', 'XZA+', 'Pure', 'Adventure', 'Accomplished', 'Creative', 'Creative+', 'Fearless', 'Fearless+', 'Smart', 'Smart+', 'Empowered', 'Empowered+', 'Long Range', 'Medium Range', 'iCNG', 'Dark Edition', 'AMT', 'DCA'],
  Mahindra: ['B4', 'B6', 'N4', 'N8', 'N10', 'N11', 'S', 'S11', 'Z2', 'Z4', 'Z6', 'Z8', 'Z8 L', 'MX1', 'MX2', 'MX3', 'AX3', 'AX5', 'AX5 L', 'AX7', 'AX7 L', 'LX', 'AX', 'Pack One', 'Pack Two', 'Pack Three', '4x4', 'AT'],
  Honda: ['E', 'S', 'SV', 'V', 'VX', 'ZX', 'Apex Edition', 'CVT', 'MT'],
  Toyota: ['E', 'S', 'G', 'GX', 'GX+', 'V', 'VX', 'ZX', 'ZX (O)', 'Strong Hybrid', 'Legender', 'GR-S', '4x2 AT', '4x4 AT', 'Neo Drive'],
  Kia: ['HTE', 'HTE (O)', 'HTK', 'HTK (O)', 'HTK+', 'HTX', 'HTX+', 'HTX+ (O)', 'GTX', 'GTX+', 'X-Line', 'Premium', 'Prestige', 'Prestige Plus', 'Luxury', 'Luxury Plus', 'Limousine', 'iMT', 'DCT', 'IVT'],
  Renault: ['RXE', 'RXL', 'RXL (O)', 'RXT', 'RXT (O)', 'RXZ', 'Climber', 'Emotion', 'Evolution', 'Techno', 'AMT', 'CVT'],
  Skoda: ['Classic', 'Signature', 'Signature+', 'Prestige', 'Active', 'Ambition', 'Style', 'Monte Carlo', 'Sportline', 'L&K', 'Laurin & Klement', 'Onyx', 'DSG'],
  Volkswagen: ['Trendline', 'Comfortline', 'Highline', 'Highline Plus', 'Topline', 'GT', 'GT Plus', 'GT Line', 'Chrome', 'DSG'],
  MG: ['Executive', 'Excite', 'Exclusive', 'Exclusive Pro', 'Essence', 'Style', 'Super', 'Smart', 'Sharp', 'Sharp Pro', 'Savvy Pro', 'Select Pro', 'Blackstorm', 'CVT'],
  Nissan: ['XE', 'XL', 'XV', 'XV Premium', 'Tekna', 'Tekna+', 'Acenta', 'N-Connecta', 'Turbo CVT'],
  Other: ['Base', 'Mid', 'Top', 'Titanium', 'Trend', 'Ambiente', 'LT', 'LTZ', 'Feel', 'Shine', 'Max', 'Plus', 'You', 'AT', 'MT'],
}
export const variantsFor = (make) => VARIANTS[make] || PREMIUM_TRIMS
export const modelsFor = (make) => MODELS[make] || []
export const carName = (j) => [j.make === 'Other' ? '' : j.make, j.model, j.variant].filter(Boolean).join(' ')
