"""Bake seamless SVG material tiles offline. Requires NumPy and Pillow."""
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / "public" / "materials"
OUT.mkdir(exist_ok=True)
SIZE = 512
rng = np.random.default_rng(715)
v, u = np.mgrid[:SIZE, :SIZE] / SIZE


def noise(cells_x, cells_y):
    lattice = rng.normal(size=(cells_y, cells_x))
    x, y = u * cells_x, v * cells_y
    ix, iy = x.astype(int), y.astype(int)
    a, b = x % 1, y % 1
    a, b = a*a*(3-2*a), b*b*(3-2*b)
    def corner(dx, dy):
        return lattice[(iy+dy) % cells_y, (ix+dx) % cells_x]
    return ((1-a)*corner(0, 0) + a*corner(1, 0))*(1-b) + ((1-a)*corner(0, 1) + a*corner(1, 1))*b


def normal(height, amplitude):
    dx = (np.roll(height, 1, 1) - np.roll(height, -1, 1))*amplitude
    dy = (np.roll(height, 1, 0) - np.roll(height, -1, 0))*amplitude
    n = np.stack([dx, dy, np.ones_like(dx)], axis=-1)
    return n / np.linalg.norm(n, axis=-1, keepdims=True)


def save(name, rgb):
    Image.fromarray(np.uint8(255*np.clip(rgb, 0, 1))).save(OUT / (name + ".webp"), quality=88, method=6)


def film(linear):
    # ACES fitted curve followed by display gamma.
    x = np.maximum(linear, 0)
    return np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14), 0, 1)**(1/2.2)


grain = noise(180, 180)
mottle = noise(6, 7)*.55 + noise(28, 24)*.3
# Relief and coating wear: expose brighter metal only along abraded ridge edges.
phase = u*8 + .006*noise(4, 8)
ridge = np.clip(np.cos(2*np.pi*phase)*1.85, -1, 1)
wear = np.clip((noise(90, 20) + grain*.4 - 1.55)*2, 0, 1)
exposed = wear*np.maximum(0, ridge)
n = normal(ridge + .05*mottle + .007*grain, 8)
light = np.array([-.76, -.28, .585])
half = light + [0, 0, 1]
half /= np.linalg.norm(half)
nl = np.maximum(n@light, .001)
nh = np.maximum(n@half, 0)
nv = np.maximum(n[..., 2], .001)
rough = np.clip(.52 + .11*mottle - .18*exposed, .23, .8)
alpha2 = rough**4
distribution = alpha2 / (np.pi*((nh**2)*(alpha2-1)+1)**2)
f0 = .04*(1-exposed) + .58*exposed
geometry = nl/(nl*(1-rough*.5)+rough*.5)
specular = distribution*geometry*f0 / (4*nv)
shade = (.36 + .53*nl + .08*ridge + .04*mottle + .014*grain + specular)
# Neutral transparent lighting overlay preserves the application's booking colours.
delta = np.clip((film(shade)-film(.68))*3.6, -.65, .5)
rgb = np.where(delta[..., None] > 0, [1., .98, .91], [.035, .051, .055])
save("pressed-steel", np.dstack([rgb, np.abs(delta)]))
for name, colour in [('quay', [.37,.35,.30]), ('asphalt', [.070,.079,.085])]:
    aggregate = .78 + .16*grain + .15*mottle + .04*noise(60, 8)
    save(name, film(np.array(colour)*aggregate[..., None]))

# Periodic directional swell with horizontal Gerstner displacement and capillary detail.
x, y = u.copy(), v.copy()
height = np.zeros_like(u)
for kx, ky, amp in [(2,5,.68),(3,9,.33),(-4,14,.21),(8,27,.11),(-6,54,.052),(11,85,.022)]:
    angle = 2*np.pi*(kx*x+ky*y) + rng.uniform(0, 6)
    height += amp*np.sin(angle)
    x += .03*amp*kx/(kx*kx+ky*ky)*np.cos(angle)
    y += .03*amp*ky/(kx*kx+ky*ky)*np.cos(angle)
height += .08*noise(24, 54) + .021*noise(70, 130)
n = normal(height, 2.15)
view = np.array([-.2, -.79, .58])
nv = np.clip(n@view, .015, 1)
reflection = 2*nv[..., None]*n - view
fresnel = .021 + .979*(1-nv)**5
sky = np.array([.63,.78,.91])*(.62+.4*np.maximum(reflection[...,2],0))[...,None]
sun = np.maximum(0, reflection@np.array([.13,.91,.394]))**90
absorption = np.exp(-np.array([1.55,.52,.39])*(2.5 + .23*height[...,None]))
water = [.008,.031,.045] + absorption*[.17,.22,.23]
save("harbour-water", film(water*(1-fresnel[...,None]) + sky*fresnel[...,None] + sun[...,None]*[.43,.38,.28]))
