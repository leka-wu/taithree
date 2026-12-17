# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: MIT
"""Resample a local NOAA ETOPO 2022 15 arc-second GeoTIFF for the island sandbox.

NOAA National Centers for Environmental Information (2022).
https://doi.org/10.25921/fd45-gt74  Accessed 2026-12-17.
Source tile:
https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif/ETOPO_2022_v1_15s_N30E120_surface.tif
Requires Pillow and NumPy. No network requests or raw tile in the distribution.
"""
from hashlib import sha256
from pathlib import Path
from sys import argv

import numpy as np
from PIL import Image

EXPECTED = '5b46d290694fb0b5019b800334c6eb42157fe4fea0bc0b253c54424db924bb70'
DEST = Path(__file__).resolve().parents[1] / 'site/games/island.bin'


def build(filename):
    if sha256(filename.read_bytes()).hexdigest() != EXPECTED:
        raise ValueError('Expected ETOPO_2022_v1_15s_N30E120_surface.tif')
    with Image.open(filename) as im:
        z = np.array(im, dtype=np.float64)
    # Cell centres at 15 arc seconds. Output is north-up, approx. 1.17 km
    # per cell at 23.6 N. West of 120 E the game board contains ocean.
    i = np.arange(540)
    j = np.arange(1070,2010)
    x = np.rint(120 + ((i + .5)/240 - 1)/.0115).astype(int)
    y = np.rint(180 + (23.60 - (30 - (j + .5)/240))/.0105).astype(int)
    xy = y[:,None]*241 + x[None,:]
    values = z[j[:,None],i[None,:]]
    use = (y[:,None] >= 0) & (y[:,None] <= 360) & (x[None,:] < 241)
    num = 241*361
    keys = xy[use]
    elevations = values[use]
    count = np.bincount(keys, minlength=num)
    land = np.bincount(keys, elevations>0, minlength=num)
    sums = np.bincount(keys, np.maximum(elevations,0), minlength=num)
    # Blend a little of the local maximum to preserve small ridgelines.
    high = np.zeros(num)
    np.maximum.at(high,keys,elevations)
    h = np.where(land>count*.4, .75*sums/np.maximum(1,land)+.25*high,0)
    h = np.rint(h).reshape((361,241)).astype('<u2')
    if not (24000 < np.count_nonzero(h) < 29000 and 3400 < h.max() < 4000):
        raise ValueError('Unrecognised geographic extent')
    DEST.write_bytes(h.tobytes())
    print(DEST.name, h.shape, np.count_nonzero(h), 'land cells, maximum', h.max())


if __name__ == '__main__':
    build(Path(argv[1]))
