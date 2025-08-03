import React, { useRef, useEffect } from "react"
import * as d3 from "d3"

const SingleSeriesChart = ({ data }) => {

    const width = 1024
    const height = 600
    const lineColor = "steelblue"
    const margin = {
        top: 10,
        right: 50,
        bottom: 50,
        left: 50
    }

    const svgRef = useRef()

    // data: [[x, y],[x,y], ...] where y may be null

    useEffect(() => {
        const svg = d3.select(svgRef.current)

        //clear previous content
        svg.selectAll("*").remove()

        //filters out data points where y is null
        const validData = data.filter(([_, y]) => y !== null)
        //all x (even those with null y) because X-axis must include all real data points, even if y is missing
        const xRange = data.map(d => d[0])
        const yRange = validData.map(d => d[1])

        //declare the x (horizontal position) scale (min to max x-value from x)
        const x = d3.scaleLinear()
            .domain(d3.extent(xRange))
            .range([margin.left, width - margin.right])

        //declare the y (vertical position) scale (min to max x-value from y)
        const y = d3.scaleLinear()
            .domain([Math.min(...yRange, 0), Math.max(...yRange, 0)])
            .range([height - margin.bottom, margin.top])
            .nice()
        //range(): pixel mapping from bottom to top
        //nice(): rounds domain to good numbers

        //declare the line generator , d3.line(): creates a path generator)
        const line = d3.line()
            .defined(d => d[1] !== null) //skip null values, defined(): skip null values
            .x(d => x(d[0]))   // x position(convert data to pixel values)
            .y(d => y(d[1])) // y position(convert data to pixel values)

        //append a path for the line.add path to svg
        svg.append("path")
            .datum(data)
            .attr("fill", "none")
            .attr("stroke", lineColor)
            .attr("stroke-width", 1.5)
            .attr("d", line)

        //add the x-axis,draws x-axis at the bottom
        svg.append("g")
            .attr("transform", `translate(0,${height - margin.bottom})`)
            .call(d3.axisBottom(x))

        // .call(d3.axisBottom(x).ticks(width / 80).tickSizeOuter(0))
        //x labels are 1024/80=12.8 but Because D3 found a nice step size that resulted in more than 13 well-distributed labels

        //add the y-axis, remove the domain line, add grid lines and a label
        svg.append("g")
            .attr("transform", `translate(${margin.left},0)`)
            .call(d3.axisLeft(y))

        //draw dots at valid points(no null y)
        svg.selectAll("circle")
            .data(validData)
            .enter()
            .append("circle")
            .attr("cx", d => x(d[0]))
            .attr("cy", d => y(d[1]))
            .attr("r", 3)
            .attr("fill", lineColor)
            .attr("stroke", "white")
            .attr("stroke-width", 1.5)

    }, [data]);

    return <svg ref={svgRef} width={width} height={height} />
};

export default SingleSeriesChart;
