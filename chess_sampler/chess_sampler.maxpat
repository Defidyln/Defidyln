{
	"patcher" : 	{
		"fileversion" : 1,
		"appversion" : 		{
			"major" : 8,
			"minor" : 6,
			"revision" : 0,
			"architecture" : "x64",
			"modernui" : 1
		},
		"classnamespace" : "dsp.toplevel",
		"rect" : [ 100.0, 100.0, 920.0, 560.0 ],
		"bglocked" : 0,
		"openinpresentation" : 1,
		"default_fontsize" : 12.0,
		"default_fontface" : 0,
		"default_fontname" : "Arial",
		"gridonopen" : 1,
		"gridsize" : [ 15.0, 15.0 ],
		"gridsnaponopen" : 1,
		"openonsave" : 1,
		"toolbarvisible" : 1,
		"statusbarvisible" : 2,
		"showontab" : 1,
		"bgcolor" : [ 0.13, 0.13, 0.15, 1.0 ],
		"boxes" : [ 

			{
				"box" : {
					"id" : "obj-1",
					"maxclass" : "comment",
					"text" : "CHESS SAMPLER",
					"patching_rect" : [ 20.0, 15.0, 300.0, 34.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 20.0, 15.0, 300.0, 34.0 ],
					"fontname" : "Arial",
					"fontsize" : 22.0,
					"fontface" : 1,
					"textcolor" : [ 0.92, 0.92, 0.88, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},
			{
				"box" : {
					"id" : "obj-2",
					"maxclass" : "comment",
					"text" : "Click a piece to select  ·  click destination to move  ·  moving triggers sample playback",
					"patching_rect" : [ 20.0, 52.0, 590.0, 18.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 20.0, 52.0, 590.0, 18.0 ],
					"fontname" : "Arial",
					"fontsize" : 10.0,
					"textcolor" : [ 0.65, 0.65, 0.60, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},

			{
				"box" : {
					"id" : "obj-3",
					"maxclass" : "jsui",
					"patching_rect" : [ 20.0, 75.0, 320.0, 320.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 20.0, 75.0, 320.0, 320.0 ],
					"filename" : "chess_board.js",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "" ]
				}
			},

			{
				"box" : {
					"id" : "obj-4",
					"maxclass" : "comment",
					"text" : "PIECE TYPE",
					"patching_rect" : [ 360.0, 75.0, 130.0, 20.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 360.0, 75.0, 130.0, 20.0 ],
					"fontname" : "Arial",
					"fontsize" : 11.0,
					"fontface" : 1,
					"textcolor" : [ 0.85, 0.85, 0.80, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},
			{
				"box" : {
					"id" : "obj-5",
					"maxclass" : "umenu",
					"patching_rect" : [ 360.0, 98.0, 185.0, 22.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 360.0, 98.0, 185.0, 22.0 ],
					"items" : [ "Pawn", "Knight", "Bishop", "Rook", "Queen", "King" ],
					"numinlets" : 1,
					"numoutlets" : 3,
					"outlettype" : [ "int", "", "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-6",
					"maxclass" : "message",
					"text" : "clearBoard",
					"patching_rect" : [ 360.0, 135.0, 85.0, 22.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 360.0, 135.0, 85.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-7",
					"maxclass" : "message",
					"text" : "setupPosition",
					"patching_rect" : [ 455.0, 135.0, 105.0, 22.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 455.0, 135.0, 105.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-8",
					"maxclass" : "comment",
					"text" : "Ready  —  use piece selector, then click the board",
					"patching_rect" : [ 360.0, 170.0, 290.0, 40.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 360.0, 170.0, 290.0, 40.0 ],
					"fontname" : "Arial",
					"fontsize" : 10.5,
					"textcolor" : [ 0.55, 0.90, 0.65, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},

			{
				"box" : {
					"id" : "obj-9",
					"maxclass" : "comment",
					"text" : "SAMPLES  ·  drag audio files onto each slot",
					"patching_rect" : [ 20.0, 408.0, 300.0, 18.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 20.0, 408.0, 300.0, 18.0 ],
					"fontname" : "Arial",
					"fontsize" : 10.5,
					"fontface" : 1,
					"textcolor" : [ 0.85, 0.85, 0.80, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},

			{
				"box" : {
					"id" : "obj-10",
					"maxclass" : "comment",
					"text" : "Pawn  ×1.0",
					"patching_rect" : [ 20.0, 430.0, 80.0, 16.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 20.0, 430.0, 80.0, 16.0 ],
					"fontsize" : 9.5,
					"textcolor" : [ 0.97, 0.97, 0.87, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},
			{
				"box" : {
					"id" : "obj-11",
					"maxclass" : "newobj",
					"text" : "live.drop",
					"patching_rect" : [ 20.0, 448.0, 82.0, 36.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 20.0, 448.0, 82.0, 36.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},

			{
				"box" : {
					"id" : "obj-12",
					"maxclass" : "comment",
					"text" : "Knight  +125ms",
					"patching_rect" : [ 112.0, 430.0, 90.0, 16.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 112.0, 430.0, 90.0, 16.0 ],
					"fontsize" : 9.5,
					"textcolor" : [ 0.78, 0.88, 0.98, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},
			{
				"box" : {
					"id" : "obj-13",
					"maxclass" : "newobj",
					"text" : "live.drop",
					"patching_rect" : [ 112.0, 448.0, 82.0, 36.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 112.0, 448.0, 82.0, 36.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},

			{
				"box" : {
					"id" : "obj-14",
					"maxclass" : "comment",
					"text" : "Bishop  ×0.75",
					"patching_rect" : [ 204.0, 430.0, 90.0, 16.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 204.0, 430.0, 90.0, 16.0 ],
					"fontsize" : 9.5,
					"textcolor" : [ 0.94, 0.80, 0.98, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},
			{
				"box" : {
					"id" : "obj-15",
					"maxclass" : "newobj",
					"text" : "live.drop",
					"patching_rect" : [ 204.0, 448.0, 82.0, 36.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 204.0, 448.0, 82.0, 36.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},

			{
				"box" : {
					"id" : "obj-16",
					"maxclass" : "comment",
					"text" : "Rook  loop",
					"patching_rect" : [ 296.0, 430.0, 80.0, 16.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 296.0, 430.0, 80.0, 16.0 ],
					"fontsize" : 9.5,
					"textcolor" : [ 0.99, 0.94, 0.72, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},
			{
				"box" : {
					"id" : "obj-17",
					"maxclass" : "newobj",
					"text" : "live.drop",
					"patching_rect" : [ 296.0, 448.0, 82.0, 36.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 296.0, 448.0, 82.0, 36.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},

			{
				"box" : {
					"id" : "obj-18",
					"maxclass" : "comment",
					"text" : "Queen  ×2.0",
					"patching_rect" : [ 388.0, 430.0, 80.0, 16.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 388.0, 430.0, 80.0, 16.0 ],
					"fontsize" : 9.5,
					"textcolor" : [ 0.80, 0.98, 0.80, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},
			{
				"box" : {
					"id" : "obj-19",
					"maxclass" : "newobj",
					"text" : "live.drop",
					"patching_rect" : [ 388.0, 448.0, 82.0, 36.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 388.0, 448.0, 82.0, 36.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},

			{
				"box" : {
					"id" : "obj-20",
					"maxclass" : "comment",
					"text" : "King  ×0.5 loop",
					"patching_rect" : [ 480.0, 430.0, 90.0, 16.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 480.0, 430.0, 90.0, 16.0 ],
					"fontsize" : 9.5,
					"textcolor" : [ 0.98, 0.78, 0.78, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},
			{
				"box" : {
					"id" : "obj-21",
					"maxclass" : "newobj",
					"text" : "live.drop",
					"patching_rect" : [ 480.0, 448.0, 82.0, 36.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 480.0, 448.0, 82.0, 36.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},

			{
				"box" : {
					"id" : "obj-22",
					"maxclass" : "comment",
					"text" : "OUTPUT",
					"patching_rect" : [ 600.0, 75.0, 80.0, 18.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 600.0, 75.0, 80.0, 18.0 ],
					"fontname" : "Arial",
					"fontsize" : 11.0,
					"fontface" : 1,
					"textcolor" : [ 0.85, 0.85, 0.80, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},
			{
				"box" : {
					"id" : "obj-23",
					"maxclass" : "live.gain~",
					"patching_rect" : [ 600.0, 800.0, 48.0, 195.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 600.0, 97.0, 48.0, 195.0 ],
					"numinlets" : 2,
					"numoutlets" : 5,
					"outlettype" : [ "signal", "signal", "signal", "signal", "" ]
				}
			},

			{
				"box" : {
					"id" : "obj-24",
					"maxclass" : "newobj",
					"text" : "live.thisdevice",
					"patching_rect" : [ 20.0, 540.0, 115.0, 22.0 ],
					"numinlets" : 0,
					"numoutlets" : 2,
					"outlettype" : [ "bang", "bang" ]
				}
			},
			{
				"box" : {
					"id" : "obj-25",
					"maxclass" : "newobj",
					"text" : "loadbang",
					"patching_rect" : [ 155.0, 540.0, 65.0, 22.0 ],
					"numinlets" : 0,
					"numoutlets" : 1,
					"outlettype" : [ "bang" ]
				}
			},

			{
				"box" : {
					"id" : "obj-30",
					"maxclass" : "newobj",
					"text" : "route 1 2 3 4 5 6",
					"patching_rect" : [ 20.0, 580.0, 200.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 7,
					"outlettype" : [ "", "", "", "", "", "", "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-31",
					"maxclass" : "newobj",
					"text" : "prepend setPieceType",
					"patching_rect" : [ 360.0, 540.0, 145.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-32",
					"maxclass" : "newobj",
					"text" : "prepend set",
					"patching_rect" : [ 360.0, 570.0, 90.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-33",
					"maxclass" : "newobj",
					"text" : "delay 125",
					"patching_rect" : [ 170.0, 608.0, 68.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "bang" ]
				}
			},

			{
				"box" : {
					"id" : "obj-40",
					"maxclass" : "newobj",
					"text" : "prepend read",
					"patching_rect" : [ 20.0, 497.0, 92.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-41",
					"maxclass" : "newobj",
					"text" : "prepend read",
					"patching_rect" : [ 112.0, 497.0, 92.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-42",
					"maxclass" : "newobj",
					"text" : "prepend read",
					"patching_rect" : [ 204.0, 497.0, 92.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-43",
					"maxclass" : "newobj",
					"text" : "prepend read",
					"patching_rect" : [ 296.0, 497.0, 92.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-44",
					"maxclass" : "newobj",
					"text" : "prepend read",
					"patching_rect" : [ 388.0, 497.0, 92.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-45",
					"maxclass" : "newobj",
					"text" : "prepend read",
					"patching_rect" : [ 480.0, 497.0, 92.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},

			{
				"box" : {
					"id" : "obj-50",
					"maxclass" : "newobj",
					"text" : "buffer~ piece_1",
					"patching_rect" : [ 20.0, 525.0, 110.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-51",
					"maxclass" : "newobj",
					"text" : "buffer~ piece_2",
					"patching_rect" : [ 112.0, 525.0, 110.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-52",
					"maxclass" : "newobj",
					"text" : "buffer~ piece_3",
					"patching_rect" : [ 204.0, 525.0, 110.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-53",
					"maxclass" : "newobj",
					"text" : "buffer~ piece_4",
					"patching_rect" : [ 296.0, 525.0, 110.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-54",
					"maxclass" : "newobj",
					"text" : "buffer~ piece_5",
					"patching_rect" : [ 388.0, 525.0, 110.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-55",
					"maxclass" : "newobj",
					"text" : "buffer~ piece_6",
					"patching_rect" : [ 480.0, 525.0, 110.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},

			{
				"box" : {
					"id" : "obj-60",
					"maxclass" : "newobj",
					"text" : "t 1",
					"patching_rect" : [ 20.0, 638.0, 32.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "int" ]
				}
			},
			{
				"box" : {
					"id" : "obj-61",
					"maxclass" : "newobj",
					"text" : "t 1",
					"patching_rect" : [ 170.0, 638.0, 32.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "int" ]
				}
			},
			{
				"box" : {
					"id" : "obj-62",
					"maxclass" : "newobj",
					"text" : "t 1",
					"patching_rect" : [ 320.0, 638.0, 32.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "int" ]
				}
			},
			{
				"box" : {
					"id" : "obj-63",
					"maxclass" : "newobj",
					"text" : "t 1",
					"patching_rect" : [ 470.0, 638.0, 32.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "int" ]
				}
			},
			{
				"box" : {
					"id" : "obj-64",
					"maxclass" : "newobj",
					"text" : "t 1",
					"patching_rect" : [ 620.0, 638.0, 32.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "int" ]
				}
			},
			{
				"box" : {
					"id" : "obj-65",
					"maxclass" : "newobj",
					"text" : "t 1",
					"patching_rect" : [ 770.0, 638.0, 32.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "int" ]
				}
			},

			{
				"box" : {
					"id" : "obj-70",
					"maxclass" : "newobj",
					"text" : "groove~ piece_1 0",
					"patching_rect" : [ 20.0, 670.0, 125.0, 22.0 ],
					"numinlets" : 3,
					"numoutlets" : 3,
					"outlettype" : [ "signal", "signal", "bang" ]
				}
			},
			{
				"box" : {
					"id" : "obj-71",
					"maxclass" : "newobj",
					"text" : "groove~ piece_2 0",
					"patching_rect" : [ 155.0, 670.0, 125.0, 22.0 ],
					"numinlets" : 3,
					"numoutlets" : 3,
					"outlettype" : [ "signal", "signal", "bang" ]
				}
			},
			{
				"box" : {
					"id" : "obj-72",
					"maxclass" : "newobj",
					"text" : "groove~ piece_3 0",
					"patching_rect" : [ 290.0, 670.0, 125.0, 22.0 ],
					"numinlets" : 3,
					"numoutlets" : 3,
					"outlettype" : [ "signal", "signal", "bang" ]
				}
			},
			{
				"box" : {
					"id" : "obj-73",
					"maxclass" : "newobj",
					"text" : "groove~ piece_4 1",
					"patching_rect" : [ 425.0, 670.0, 125.0, 22.0 ],
					"numinlets" : 3,
					"numoutlets" : 3,
					"outlettype" : [ "signal", "signal", "bang" ]
				}
			},
			{
				"box" : {
					"id" : "obj-74",
					"maxclass" : "newobj",
					"text" : "groove~ piece_5 0",
					"patching_rect" : [ 560.0, 670.0, 125.0, 22.0 ],
					"numinlets" : 3,
					"numoutlets" : 3,
					"outlettype" : [ "signal", "signal", "bang" ]
				}
			},
			{
				"box" : {
					"id" : "obj-75",
					"maxclass" : "newobj",
					"text" : "groove~ piece_6 1",
					"patching_rect" : [ 695.0, 670.0, 125.0, 22.0 ],
					"numinlets" : 3,
					"numoutlets" : 3,
					"outlettype" : [ "signal", "signal", "bang" ]
				}
			},

			{
				"box" : {
					"id" : "obj-80",
					"maxclass" : "message",
					"text" : "1.",
					"patching_rect" : [ 60.0, 608.0, 32.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-81",
					"maxclass" : "message",
					"text" : "1.",
					"patching_rect" : [ 245.0, 608.0, 32.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-82",
					"maxclass" : "message",
					"text" : "0.75",
					"patching_rect" : [ 356.0, 608.0, 40.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-83",
					"maxclass" : "message",
					"text" : "1.",
					"patching_rect" : [ 510.0, 608.0, 32.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-84",
					"maxclass" : "message",
					"text" : "2.",
					"patching_rect" : [ 655.0, 608.0, 32.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},
			{
				"box" : {
					"id" : "obj-85",
					"maxclass" : "message",
					"text" : "0.5",
					"patching_rect" : [ 800.0, 608.0, 36.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},

			{
				"box" : {
					"id" : "obj-90",
					"maxclass" : "newobj",
					"text" : "+~",
					"patching_rect" : [ 20.0, 710.0, 32.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "signal" ]
				}
			},
			{
				"box" : {
					"id" : "obj-91",
					"maxclass" : "newobj",
					"text" : "+~",
					"patching_rect" : [ 290.0, 710.0, 32.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "signal" ]
				}
			},
			{
				"box" : {
					"id" : "obj-92",
					"maxclass" : "newobj",
					"text" : "+~",
					"patching_rect" : [ 560.0, 710.0, 32.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "signal" ]
				}
			},
			{
				"box" : {
					"id" : "obj-93",
					"maxclass" : "newobj",
					"text" : "+~",
					"patching_rect" : [ 155.0, 740.0, 32.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "signal" ]
				}
			},
			{
				"box" : {
					"id" : "obj-94",
					"maxclass" : "newobj",
					"text" : "+~",
					"patching_rect" : [ 360.0, 770.0, 32.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "signal" ]
				}
			},
			{
				"box" : {
					"id" : "obj-95",
					"maxclass" : "newobj",
					"text" : "*~ 0.2",
					"patching_rect" : [ 360.0, 800.0, 52.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "signal" ]
				}
			},
			{
				"box" : {
					"id" : "obj-96",
					"maxclass" : "newobj",
					"text" : "plugout~",
					"patching_rect" : [ 360.0, 860.0, 63.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 0
				}
			},

			{
				"box" : {
					"id" : "obj-100",
					"maxclass" : "comment",
					"text" : "TRANSPORT SYNC",
					"patching_rect" : [ 660.0, 75.0, 200.0, 20.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 660.0, 75.0, 200.0, 20.0 ],
					"fontname" : "Arial",
					"fontsize" : 11.0,
					"fontface" : 1,
					"textcolor" : [ 0.85, 0.85, 0.80, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},
			{
				"box" : {
					"id" : "obj-101",
					"maxclass" : "newobj",
					"text" : "transport",
					"patching_rect" : [ 660.0, 540.0, 62.0, 22.0 ],
					"numinlets" : 1,
					"numoutlets" : 5,
					"outlettype" : [ "int", "float", "float", "float", "list" ]
				}
			},
			{
				"box" : {
					"id" : "obj-102",
					"maxclass" : "newobj",
					"text" : "number~",
					"patching_rect" : [ 660.0, 570.0, 80.0, 22.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 660.0, 98.0, 100.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 2,
					"outlettype" : [ "signal", "float" ]
				}
			},
			{
				"box" : {
					"id" : "obj-103",
					"maxclass" : "comment",
					"text" : "BPM",
					"patching_rect" : [ 770.0, 98.0, 40.0, 22.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 770.0, 98.0, 40.0, 22.0 ],
					"fontsize" : 10.0,
					"textcolor" : [ 0.65, 0.65, 0.60, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			},
			{
				"box" : {
					"id" : "obj-104",
					"maxclass" : "newobj",
					"text" : "metro 250",
					"patching_rect" : [ 660.0, 600.0, 72.0, 22.0 ],
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "bang" ]
				}
			},
			{
				"box" : {
					"id" : "obj-105",
					"maxclass" : "comment",
					"text" : "1/8-note grid (sync Knight triggers)",
					"patching_rect" : [ 660.0, 125.0, 240.0, 40.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 660.0, 125.0, 240.0, 40.0 ],
					"fontsize" : 9.5,
					"textcolor" : [ 0.60, 0.60, 0.58, 1.0 ],
					"numinlets" : 1,
					"numoutlets" : 0
				}
			}

		],
		"lines" : [ 

			{
				"patchline" : {
					"source" : [ "obj-5", 0 ],
					"destination" : [ "obj-31", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-31", 0 ],
					"destination" : [ "obj-3", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-6", 0 ],
					"destination" : [ "obj-3", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-7", 0 ],
					"destination" : [ "obj-3", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-3", 0 ],
					"destination" : [ "obj-30", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-3", 1 ],
					"destination" : [ "obj-32", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-32", 0 ],
					"destination" : [ "obj-8", 0 ]
				}
			},

			{
				"patchline" : {
					"source" : [ "obj-11", 0 ],
					"destination" : [ "obj-40", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-40", 0 ],
					"destination" : [ "obj-50", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-13", 0 ],
					"destination" : [ "obj-41", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-41", 0 ],
					"destination" : [ "obj-51", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-15", 0 ],
					"destination" : [ "obj-42", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-42", 0 ],
					"destination" : [ "obj-52", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-17", 0 ],
					"destination" : [ "obj-43", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-43", 0 ],
					"destination" : [ "obj-53", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-19", 0 ],
					"destination" : [ "obj-44", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-44", 0 ],
					"destination" : [ "obj-54", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-21", 0 ],
					"destination" : [ "obj-45", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-45", 0 ],
					"destination" : [ "obj-55", 0 ]
				}
			},

			{
				"patchline" : {
					"source" : [ "obj-30", 0 ],
					"destination" : [ "obj-60", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-30", 1 ],
					"destination" : [ "obj-33", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-33", 0 ],
					"destination" : [ "obj-61", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-30", 2 ],
					"destination" : [ "obj-62", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-30", 3 ],
					"destination" : [ "obj-63", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-30", 4 ],
					"destination" : [ "obj-64", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-30", 5 ],
					"destination" : [ "obj-65", 0 ]
				}
			},

			{
				"patchline" : {
					"source" : [ "obj-60", 0 ],
					"destination" : [ "obj-70", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-61", 0 ],
					"destination" : [ "obj-71", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-62", 0 ],
					"destination" : [ "obj-72", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-63", 0 ],
					"destination" : [ "obj-73", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-64", 0 ],
					"destination" : [ "obj-74", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-65", 0 ],
					"destination" : [ "obj-75", 0 ]
				}
			},

			{
				"patchline" : {
					"source" : [ "obj-25", 0 ],
					"destination" : [ "obj-80", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-80", 0 ],
					"destination" : [ "obj-70", 1 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-25", 0 ],
					"destination" : [ "obj-81", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-81", 0 ],
					"destination" : [ "obj-71", 1 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-25", 0 ],
					"destination" : [ "obj-82", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-82", 0 ],
					"destination" : [ "obj-72", 1 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-25", 0 ],
					"destination" : [ "obj-83", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-83", 0 ],
					"destination" : [ "obj-73", 1 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-25", 0 ],
					"destination" : [ "obj-84", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-84", 0 ],
					"destination" : [ "obj-74", 1 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-25", 0 ],
					"destination" : [ "obj-85", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-85", 0 ],
					"destination" : [ "obj-75", 1 ]
				}
			},

			{
				"patchline" : {
					"source" : [ "obj-70", 0 ],
					"destination" : [ "obj-90", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-71", 0 ],
					"destination" : [ "obj-90", 1 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-72", 0 ],
					"destination" : [ "obj-91", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-73", 0 ],
					"destination" : [ "obj-91", 1 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-74", 0 ],
					"destination" : [ "obj-92", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-75", 0 ],
					"destination" : [ "obj-92", 1 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-90", 0 ],
					"destination" : [ "obj-93", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-91", 0 ],
					"destination" : [ "obj-93", 1 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-92", 0 ],
					"destination" : [ "obj-94", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-93", 0 ],
					"destination" : [ "obj-94", 1 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-94", 0 ],
					"destination" : [ "obj-95", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-95", 0 ],
					"destination" : [ "obj-23", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-95", 0 ],
					"destination" : [ "obj-23", 1 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-23", 0 ],
					"destination" : [ "obj-96", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-23", 1 ],
					"destination" : [ "obj-96", 1 ]
				}
			},

			{
				"patchline" : {
					"source" : [ "obj-101", 2 ],
					"destination" : [ "obj-102", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-24", 0 ],
					"destination" : [ "obj-104", 0 ]
				}
			}

		],
		"parameters" : 		{
		},
		"dependency_cache" : [ ],
		"autosave" : 0
	}
}
