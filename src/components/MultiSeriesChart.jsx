import React, { useRef, useEffect } from "react";
import * as d3 from "d3";

const MultiSeriesChart = ({ data }) => {

    const width = 1024
    const height = 600
    const colors = ["blue", "green", "red"]
    const margin = {
        top: 10,
        right: 50,
        bottom: 50,
        left: 50
    }

    const svgRef = useRef()

    // data: [x,[line1, line2,line3],[x,[line1,line2,line3]], ...] where some of lines may be null

    useEffect(() => {

        const svg = d3.select(svgRef.current)

        //clear previous content
        svg.selectAll("*").remove()

        //calculates how many series(lines) exist
        const seriesCount = data[0][1].length

        //create array for each series
        //[[1,[10,20]], [2,[15,25]]] becomes:
        //Series 1: [[1, 10], [2, 15]]
        //Series 2: [[1, 20], [2, 25]]
        const seriesArray = Array.from({ length: seriesCount }, (_, i) =>
            data.map(([x, values]) => [x, values[i]])
        )

        // declare the x (horizontal position) scale(min to max x - value from x)
        const x = d3.scaleLinear()
            .domain(d3.extent(data, d => d[0])) //d3.extent() gives [min, max] of all x-values
            .range([margin.left, width - margin.right])

        //filters out data points where y is null
        const yValues = seriesArray.flat().map(d => d[1]).filter(y => y !== null)

        const y = d3.scaleLinear()
            .domain(d3.extent(yValues))
            .range([height - margin.bottom, margin.top])
            .nice()

        //declare the line generator (skip nulls)
        const line = d3.line()
            .defined(d => d[1] !== null)
            .x(d => x(d[0]))
            .y(d => y(d[1]))

        //draw lines and dots
        seriesArray.forEach((series, i) => {
            const color = colors[i % colors.length]

            //line
            svg.append("path")
                .datum(series)
                .attr("fill", "none")
                .attr("stroke", color)
                .attr("stroke-width", 1.5)
                .attr("d", line)

            //dots for valid points (not null)
            svg.selectAll(`.dot-${i}`)
                .data(series.filter(([_, y]) => y !== null))
                .enter()
                .append("circle")
                .attr("cx", d => x(d[0]))
                .attr("cy", d => y(d[1]))
                .attr("r", 3)
                .attr("fill", color)
                .attr("stroke", "#fff")
                .attr("stroke-width", 1.5)
        });

        //add the x-axis,draws x-axis at the bottom
        svg.append("g")
            .attr("transform", `translate(0,${height - margin.bottom})`)
            .call(d3.axisBottom(x))

        //add the y-axis, remove the domain line, add grid lines and a label
        svg.append("g")
            .attr("transform", `translate(${margin.left},0)`)
            .call(d3.axisLeft(y))

    }, [data])

    return <svg ref={svgRef} width={width} height={height} />
};

export default MultiSeriesChart;
